const test = require('node:test');
const assert = require('node:assert/strict');

let createBrowserMediaPlaybackSync;
test('carrega sincronizador ESM em projeto CommonJS', async () => {
  ({ createBrowserMediaPlaybackSync } = await import('../www/js/features/audio/browserMediaPlaybackSync.mjs'));
});

function setup(initial = { queueType: null, status: 'idle' }, startImpl = () => Promise.resolve(true), native = false) {
  let state = { ...initial };
  let listener;
  let subscriptions = 0;
  let unsubscriptions = 0;
  const calls = { starts: 0, stops: 0, controller: state };
  const controller = {
    getState: () => ({ ...state }),
    subscribe(fn) {
      subscriptions += 1;
      listener = fn;
      fn({ ...state });
      return () => { unsubscriptions += 1; listener = null; };
    }
  };
  const initialize = createBrowserMediaPlaybackSync({
    controller,
    start() { calls.starts += 1; return startImpl(); },
    stop() { calls.stops += 1; },
    isNative: () => native
  });
  const cleanup = initialize();
  return {
    calls, controller, cleanup, initialize,
    get subscriptions() { return subscriptions; },
    get unsubscriptions() { return unsubscriptions; },
    set(next) { state = { ...next }; calls.controller = state; listener?.({ ...state }); }
  };
}
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('inicia ao entrar em playing na fila title-study', async () => {
  const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  assert.equal(h.calls.starts, 1);
});

test('não reinicia em atualizações de segmentos enquanto continua playing', async () => {
  const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.set({ queueType: 'title-study', status: 'playing', segmentIndex: 1 }); await tick();
  assert.equal(h.calls.starts, 1);
});

test('para ao pausar e reinicia ao retomar', async () => {
  const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.set({ queueType: 'title-study', status: 'paused' });
  assert.equal(h.calls.stops, 1);
  h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  assert.equal(h.calls.starts, 2);
});

test('para nos estados idle, completed e error', async () => {
  for (const status of ['idle', 'completed', 'error']) {
    const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
    h.set({ queueType: 'title-study', status });
    assert.equal(h.calls.stops, 1, status);
  }
});

test('não inicia em loading nem ready', () => {
  for (const status of ['loading', 'ready']) {
    const h = setup({ queueType: 'title-study', status });
    assert.equal(h.calls.starts, 0);
  }
});

test('ignora fila bible', () => {
  const h = setup({ queueType: 'bible', status: 'playing' });
  assert.equal(h.calls.starts, 0);
  assert.equal(h.calls.stops, 0);
});

test('para ao trocar de title-study para outra fila', async () => {
  const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.set({ queueType: 'bible', status: 'playing' });
  assert.equal(h.calls.stops, 1);
});

test('false não assume propriedade nem chama stop ao pausar', async () => {
  const h = setup({ queueType: 'title-study', status: 'ready' }, () => Promise.resolve(false));
  h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.set({ queueType: 'title-study', status: 'playing', segmentIndex: 1 }); await tick();
  assert.equal(h.calls.starts, 1);
  h.set({ queueType: 'title-study', status: 'paused' });
  assert.equal(h.calls.stops, 0);
});

test('resultado atrasado não para uma tentativa nova após retomar', async () => {
  const pending = [];
  const h = setup({ queueType: 'title-study', status: 'ready' }, () => new Promise((resolve) => pending.push(resolve)));
  h.set({ queueType: 'title-study', status: 'playing' });
  h.set({ queueType: 'title-study', status: 'paused' });
  h.set({ queueType: 'title-study', status: 'playing' });
  assert.equal(h.calls.starts, 2);
  const stopsAfterPause = h.calls.stops;
  pending[0](true); await tick();
  assert.equal(h.calls.stops, stopsAfterPause);
  pending[1](true); await tick();
  h.set({ queueType: 'title-study', status: 'paused' });
  assert.equal(h.calls.stops, stopsAfterPause + 1);
});

test('trata rejeição do start sem alterar o controlador e sem retry', async () => {
  const h = setup({ queueType: 'title-study', status: 'ready' }, () => Promise.reject(new Error('bloqueado')));
  h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.set({ queueType: 'title-study', status: 'playing', segmentIndex: 2 }); await tick();
  assert.equal(h.calls.starts, 1);
  assert.deepEqual(h.controller.getState(), { queueType: 'title-study', status: 'playing', segmentIndex: 2 });
});

test('impede início atrasado depois de stop ou cleanup', async () => {
  for (const action of ['stop', 'cleanup']) {
    let resolveStart;
    const h = setup({ queueType: 'title-study', status: 'ready' }, () => new Promise((resolve) => { resolveStart = resolve; }));
    h.set({ queueType: 'title-study', status: 'playing' });
    if (action === 'stop') h.set({ queueType: 'title-study', status: 'paused' });
    else h.cleanup();
    resolveStart(true); await tick();
    assert.ok(h.calls.stops >= 1, action);
  }
});

test('inicialização é idempotente', () => {
  const h = setup();
  assert.equal(h.initialize(), h.cleanup);
  assert.equal(h.subscriptions, 1);
});

test('não executa em Capacitor nativo', () => {
  const h = setup({ queueType: 'title-study', status: 'playing' }, () => Promise.resolve(), true);
  assert.equal(h.subscriptions, 0);
  assert.equal(h.calls.starts, 0);
});

test('cleanup remove a inscrição e para o auxiliar iniciado', async () => {
  const h = setup(); h.set({ queueType: 'title-study', status: 'playing' }); await tick();
  h.cleanup();
  assert.equal(h.unsubscriptions, 1);
  assert.equal(h.calls.stops, 1);
});
