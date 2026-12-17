const test = require('node:test');
const assert = require('node:assert/strict');

async function loadController() {
  return import('../www/js/features/audio/audioPlaybackController.mjs');
}

function createMockEngine() {
  const calls = { starts: [], stops: 0, pauses: 0, resumes: 0 };
  let lastCallbacks = null;

  return {
    calls,
    get callbacks() { return lastCallbacks; },

    async start(item, callbacks) {
      calls.starts.push(item);
      lastCallbacks = callbacks;
    },

    async stop() { calls.stops++; },
    async pause() { calls.pauses++; },
    async resume() { calls.resumes++; }
  };
}

function deferred() {
  let resolve;
  let reject;

  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

test('inicia uma fila de estudos por título e atualiza o estado', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [
      { title: 'Primeiro estudo', subtitle: 'João 1:1-5' },
      { title: 'Segundo estudo', subtitle: 'João 1:6-10' }
    ],
    playbackEngine: engine
  });

  assert.equal(controller.getState().queueType, 'title-study');
  assert.equal(controller.getState().title, 'Primeiro estudo');
  assert.equal(controller.getState().status, 'ready');

  await controller.play();

  assert.equal(controller.getState().status, 'playing');
  assert.equal(engine.calls.starts.length, 1);
});

test('anterior e próximo navegam pelos itens completos da fila', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo A' }, { title: 'Estudo B' }, { title: 'Estudo C' }],
    playbackEngine: engine
  });

  await controller.play();
  await controller.next();
  assert.equal(controller.getState().title, 'Estudo B');

  await controller.next();
  assert.equal(controller.getState().title, 'Estudo C');
  assert.equal(controller.getState().canNext, false);

  await controller.previous();
  assert.equal(controller.getState().title, 'Estudo B');
});

test('ao terminar um item, avança automaticamente para o próximo', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Gênesis 1' }, { title: 'Gênesis 2' }],
    playbackEngine: engine
  });

  await controller.play();
  engine.callbacks.onEnded();

  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Gênesis 2');
  assert.equal(controller.getState().status, 'playing');
});

test('a troca de fila interrompe o motor anterior', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const bibleEngine = createMockEngine();
  const studyEngine = createMockEngine();

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Salmos 1' }],
    playbackEngine: bibleEngine
  });
  await controller.play();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo de Salmos' }],
    playbackEngine: studyEngine
  });

  assert.equal(bibleEngine.calls.stops, 2);
  assert.equal(controller.getState().queueType, 'title-study');
  assert.equal(controller.getState().status, 'ready');
});

test('pausa, retoma e encerra a reprodução', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Mateus 1' }],
    playbackEngine: engine
  });

  await controller.play();
  await controller.pause();
  assert.equal(controller.getState().status, 'paused');

  await controller.resume();
  assert.equal(controller.getState().status, 'playing');

  await controller.stop();
  assert.equal(controller.getState().status, 'idle');
  assert.equal(controller.getState().queueType, null);
});

test('rejeita tipo de fila e motor inválidos', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();

  await assert.rejects(
    controller.claim({
      queueType: 'outro',
      items: [{ title: 'Teste' }],
      playbackEngine: createMockEngine()
    }),
    /Tipo de fila inválido/
  );

  await assert.rejects(
    controller.claim({
      queueType: 'bible',
      items: [{ title: 'Teste' }],
      playbackEngine: null
    }),
    /Motor de áudio inválido/
  );
});

test('limpa a fila se a fonte não carregar o item inicial', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await assert.rejects(controller.claim({
    queueType: 'title-study',
    source: { length: 1, async get() { return null; } },
    playbackEngine: engine
  }), /item inicial/);

  assert.equal(controller.getState().status, 'idle');
  assert.equal(controller.getState().queueType, null);
  assert.equal(await controller.play(), false);
  assert.equal(engine.calls.stops, 1);
});

test('callback de parada nativa limpa estado sem reenviar stop', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo atual' }],
    playbackEngine: engine
  });
  await controller.play();
  const stopsBeforeNativeStop = engine.calls.stops;

  engine.callbacks.onStopped();
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().status, 'idle');
  assert.equal(controller.getState().queueType, null);
  assert.equal(engine.calls.stops, stopsBeforeNativeStop);
});

test('ao terminar o último item, mantém o player em estado concluído', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Último estudo' }],
    playbackEngine: engine
  });

  await controller.play();
  engine.callbacks.onEnded();

  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().status, 'completed');
  assert.equal(controller.getState().title, 'Último estudo');
  assert.equal(controller.getState().total, 1);
  assert.equal(controller.getState().canNext, false);

  await controller.play();
  assert.equal(controller.getState().status, 'playing');
  assert.equal(engine.calls.starts.length, 2);
});

test('comandos simultâneos de avançar são executados em sequência', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'A' }, { title: 'B' }, { title: 'C' }],
    playbackEngine: engine
  });
  await controller.play();

  await Promise.all([controller.next(), controller.next()]);

  assert.equal(controller.getState().title, 'C');
  assert.equal(engine.calls.starts.length, 3);
});

test('callback antigo não avança uma fila nova', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const oldEngine = createMockEngine();
  const newEngine = createMockEngine();

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Bíblia A' }, { title: 'Bíblia B' }],
    playbackEngine: oldEngine
  });
  await controller.play();

  const oldCallbacks = oldEngine.callbacks;

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo novo' }, { title: 'Outro estudo' }],
    playbackEngine: newEngine
  });
  await controller.play();

  oldCallbacks.onEnded();
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Estudo novo');
  assert.equal(controller.getState().queueType, 'title-study');
  assert.equal(newEngine.calls.starts.length, 1);
});

test('conclusão duplicada não avança dois estudos', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo A' }, { title: 'Estudo B' }, { title: 'Estudo C' }],
    playbackEngine: engine
  });
  await controller.play();
  const completion = engine.callbacks.onEnded;

  completion();
  completion();
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Estudo B');
  assert.equal(engine.calls.starts.length, 2);
});

test('pedido nativo Próximo navega um estudo completo', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo A' }, { title: 'Estudo B' }],
    playbackEngine: engine
  });
  await controller.play();
  engine.callbacks.onNext();
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Estudo B');
  assert.equal(engine.calls.starts.length, 2);
});

test('pedido nativo Reproduzir reinicia o estudo concluído', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo único' }],
    playbackEngine: engine
  });
  await controller.play();
  engine.callbacks.onEnded();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'completed');

  engine.callbacks.onPlay();
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().status, 'playing');
  assert.equal(engine.calls.starts.length, 2);
});

test('callback antigo de parada não limpa uma fila substituta', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const oldEngine = createMockEngine();
  const newEngine = createMockEngine();

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Fila antiga' }],
    playbackEngine: oldEngine
  });
  await controller.play();
  const oldStopped = oldEngine.callbacks.onStopped;

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Fila nova' }],
    playbackEngine: newEngine
  });
  oldStopped();
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Fila nova');
  assert.equal(controller.getState().status, 'ready');
});

test('parar durante uma inicialização pendente impede estado antigo', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const started = deferred();
  const finishStart = deferred();

  const engine = {
    async start() {
      started.resolve();
      await finishStart.promise;
    },
    async stop() {}
  };

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Leitura pendente' }],
    playbackEngine: engine
  });

  const playPromise = controller.play();
  await started.promise;

  const stopPromise = controller.stop();
  finishStart.resolve();

  await playPromise;
  await stopPromise;

  assert.equal(controller.getState().status, 'idle');
  assert.equal(controller.getState().queueType, null);
});

test('erro de callback antigo não altera a fila substituta', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const oldEngine = createMockEngine();
  const newEngine = createMockEngine();

  await controller.claim({
    queueType: 'bible',
    items: [{ title: 'Leitura antiga' }],
    playbackEngine: oldEngine
  });
  await controller.play();

  const oldCallbacks = oldEngine.callbacks;

  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Estudo atual' }],
    playbackEngine: newEngine
  });
  await controller.play();

  oldCallbacks.onError(new Error('erro atrasado'));
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().title, 'Estudo atual');
  assert.equal(controller.getState().status, 'playing');
});

test('fonte sob demanda carrega somente o item selecionado e o próximo', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();
  const requested = [];

  const source = {
    length: 2103,
    async get(index) {
      requested.push(index);
      return {
        title: `Estudo ${index + 1}`,
        subtitle: `Referência ${index + 1}`
      };
    }
  };

  await controller.claim({
    queueType: 'title-study',
    source,
    playbackEngine: engine
  });

  assert.equal(controller.getState().title, 'Estudo 1');
  assert.equal(controller.getState().total, 2103);
  assert.deepEqual([...new Set(requested)], [0]);

  await controller.play();
  await controller.next();

  assert.equal(controller.getState().title, 'Estudo 2');
  assert.equal(controller.getState().index, 1);
  assert.deepEqual([...new Set(requested)], [0, 1]);
});

test('fonte sob demanda avança automaticamente sem carregar toda a fila', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();
  const engine = createMockEngine();
  const requested = [];

  const source = {
    length: 2103,
    async get(index) {
      requested.push(index);
      return { title: `Estudo ${index + 1}` };
    }
  };

  await controller.claim({
    queueType: 'title-study',
    source,
    playbackEngine: engine
  });

  await controller.play();
  engine.callbacks.onEnded();

  await new Promise(resolve => setImmediate(resolve));

  assert.equal(controller.getState().index, 1);
  assert.equal(controller.getState().title, 'Estudo 2');
  assert.deepEqual([...new Set(requested)], [0, 1]);
});

test('rejeita fonte sob demanda inválida', async () => {
  const { createAudioPlaybackController } = await loadController();
  const controller = createAudioPlaybackController();

  await assert.rejects(
    controller.claim({
      queueType: 'title-study',
      source: { length: 2103 },
      playbackEngine: createMockEngine()
    }),
    /fila items ou uma fonte source válida/
  );
});
