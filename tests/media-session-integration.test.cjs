const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function loadModules() {
  const [{ createAudioPlaybackController }, { createMediaSessionManager }] = await Promise.all([
    import('../www/js/features/audio/audioPlaybackController.mjs'),
    import('../www/js/utils/mediaSessionCore.mjs'),
  ]);
  return { createAudioPlaybackController, createMediaSessionManager };
}

function createSession() {
  const handlers = new Map();
  return {
    handlers,
    metadata: null,
    playbackState: 'none',
    setActionHandler(action, handler) { handlers.set(action, handler); },
  };
}

function createEngine() {
  const calls = { starts: [], callbacks: [], stops: 0, pauses: 0, resumes: 0 };
  return {
    calls,
    async start(item, callbacks) { calls.starts.push(item); calls.callbacks.push(callbacks); },
    async stop() { calls.stops++; },
    async pause() { calls.pauses++; },
    async resume() { calls.resumes++; },
  };
}

test('Media Session mantém metadados do estudo e direciona ações à fila compartilhada', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const controller = createAudioPlaybackController();
  const mediaSession = createSession();
  const nativeUpdates = [];
  const manager = createMediaSessionManager({
    controller,
    getMediaSession: () => mediaSession,
    createMetadata: values => ({ ...values }),
    syncNativeNotification: (...values) => nativeUpdates.push(values),
  });
  const engine = createEngine();
  let screenNextCalls = 0;

  manager.setHandlers({ onNext: () => { screenNextCalls++; } });
  await controller.claim({
    queueType: 'title-study',
    items: [
      { title: 'Dízimo', subtitle: 'Malaquias 3:10' },
      { title: 'Oferta', subtitle: '2 Coríntios 9:7' },
    ],
    playbackEngine: engine,
  });

  assert.deepEqual(mediaSession.metadata, {
    title: 'Dízimo', artist: 'Malaquias 3:10', album: 'Bíblia de Estudo LS',
  });
  await mediaSession.handlers.get('play')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'playing');

  // Uma tela bíblica pode atualizar seus handlers sem tomar posse da sessão.
  manager.setHandlers({ onNext: () => { screenNextCalls++; } });
  await mediaSession.handlers.get('nexttrack')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().title, 'Oferta');
  assert.equal(screenNextCalls, 0);
  assert.equal(engine.calls.starts.at(-1).title, 'Oferta');
  await mediaSession.handlers.get('previoustrack')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().title, 'Dízimo');
  assert.equal(mediaSession.metadata.title, 'Dízimo');
  await mediaSession.handlers.get('nexttrack')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().title, 'Oferta');
  assert.equal(mediaSession.metadata.title, 'Oferta');
  assert.equal(nativeUpdates.length, 0);

  await mediaSession.handlers.get('pause')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'paused');

  await mediaSession.handlers.get('play')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'playing');

  await mediaSession.handlers.get('stop')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'idle');
  assert.equal(mediaSession.playbackState, 'none');
});

test('limpar a tela bíblica não remove a sessão do estudo que continua tocando', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const controller = createAudioPlaybackController();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({
    controller,
    getMediaSession: () => mediaSession,
    createMetadata: values => ({ ...values }),
  });
  const engine = createEngine();

  const owner = manager.setHandlers({ onPlay: () => assert.fail('handler antigo da tela foi chamado') });
  manager.setMetadata({ title: 'Gênesis 1:1', artist: 'Narrativa em voz alta' }, owner);
  await controller.claim({
    queueType: 'title-study',
    items: [{ title: 'Criação', subtitle: 'Gênesis 1:1-5' }],
    playbackEngine: engine,
  });
  await controller.play();

  manager.clear(owner);

  assert.deepEqual(mediaSession.metadata, {
    title: 'Criação', artist: 'Gênesis 1:1-5', album: 'Bíblia de Estudo LS',
  });
  assert.equal(mediaSession.playbackState, 'playing');
  await mediaSession.handlers.get('pause')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'paused');
});

test('clear sem proprietário não apaga metadados nem handlers da tela', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const controller = createAudioPlaybackController();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({ controller, getMediaSession: () => mediaSession, createMetadata: x => ({ ...x }) });
  let calls = 0;
  const owner = manager.setHandlers({ onPlay: () => { calls++; } });
  manager.setMetadata({ title: 'Gênesis 1:1' }, owner);
  manager.setPlaybackState('paused', owner);

  assert.equal(manager.clear(), false);
  assert.deepEqual(mediaSession.metadata, { title: 'Gênesis 1:1', artist: 'Bíblia em Áudio', album: 'Bíblia de Estudo LS' });
  assert.equal(mediaSession.playbackState, 'paused');
  await mediaSession.handlers.get('play')();
  assert.equal(calls, 1);
});

test('troca de proprietário ignora atualizações e limpeza atrasadas do proprietário anterior', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({ controller: createAudioPlaybackController(), getMediaSession: () => mediaSession, createMetadata: x => ({ ...x }) });
  let oldCalls = 0;
  let newCalls = 0;
  const oldOwner = manager.setHandlers({ onPlay: () => { oldCalls++; } });
  manager.setMetadata({ title: 'Tela antiga' }, oldOwner);
  const newOwner = manager.setHandlers({ onPlay: () => { newCalls++; } });

  assert.equal(manager.setMetadata({ title: 'Atualização atrasada' }, oldOwner), false);
  assert.equal(manager.clear(oldOwner), false);
  manager.setMetadata({ title: 'Tela nova' }, newOwner);
  await mediaSession.handlers.get('play')();
  assert.equal(mediaSession.metadata.title, 'Tela nova');
  assert.equal(oldCalls, 0);
  assert.equal(newCalls, 1);
});

test('leitor readquire a Media Session após parar e reiniciar na mesma tela', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({
    controller: createAudioPlaybackController(),
    getMediaSession: () => mediaSession,
    createMetadata: values => ({ ...values }),
  });
  let owner = null;
  let readingState = 'idle';
  let chapter = 3;
  const publishState = state => manager.setPlaybackState(state, owner);
  const publishMetadata = () => manager.setMetadata({
    title: `Gênesis ${chapter}:1`, artist: 'Narrativa em voz alta',
  }, owner);
  const handlers = {
    onPlay: () => { readingState = 'playing'; publishState(readingState); },
    onPause: () => { readingState = 'paused'; publishState(readingState); },
    onStop: () => {
      const oldOwner = owner;
      owner = null;
      manager.clear(oldOwner);
      readingState = 'idle';
      owner = manager.setHandlers(handlers);
      publishMetadata();
      publishState(readingState);
    },
    onNext: () => { chapter++; publishMetadata(); },
    onPrev: () => { chapter--; publishMetadata(); },
  };

  owner = manager.setHandlers(handlers);
  publishMetadata();
  await mediaSession.handlers.get('play')();
  assert.equal(mediaSession.playbackState, 'playing');
  await mediaSession.handlers.get('pause')();
  assert.equal(mediaSession.playbackState, 'paused');
  await mediaSession.handlers.get('play')();
  assert.equal(mediaSession.playbackState, 'playing');

  const stoppedOwner = owner;
  await mediaSession.handlers.get('stop')();
  assert.notEqual(owner, stoppedOwner);
  assert.equal(mediaSession.playbackState, 'none');
  assert.deepEqual(mediaSession.metadata, {
    title: 'Gênesis 3:1', artist: 'Narrativa em voz alta', album: 'Bíblia de Estudo LS',
  });
  assert.equal(manager.setPlaybackState('playing', stoppedOwner), false);

  await mediaSession.handlers.get('play')();
  assert.equal(readingState, 'playing');
  assert.equal(mediaSession.playbackState, 'playing');
  await mediaSession.handlers.get('nexttrack')();
  assert.equal(chapter, 4);
  assert.equal(mediaSession.metadata.title, 'Gênesis 4:1');
  await mediaSession.handlers.get('previoustrack')();
  assert.equal(chapter, 3);
  assert.equal(mediaSession.metadata.title, 'Gênesis 3:1');
  assert.equal(mediaSession.handlers.size, 5); // setActionHandler substitui, não acumula listeners
});

test('reader renova a propriedade ao iniciar e mantém a separação entre Stop e desmontagem', () => {
  const source = fs.readFileSync(path.join(__dirname, '../www/js/features/bible/reader.js'), 'utf8');
  const startFresh = source.match(/function startFresh\(fromVerse\) \{([\s\S]*?)\n\s*\}/);
  const stopReading = source.match(/function stopReading\(\) \{([\s\S]*?)\n\s*\}/);
  const cleanup = source.match(/return \(\) => \{([\s\S]*?)\n\s*\};/);
  assert.ok(startFresh && stopReading && cleanup);
  assert.match(startFresh[1], /ensureMediaSessionOwner\(\)/);
  assert.match(stopReading[1], /clearOwnedMediaSession\(\)[\s\S]*ensureMediaSessionOwner\(\)/);
  const ensureOwner = source.match(/function ensureMediaSessionOwner\(\) \{([\s\S]*?)\n\s*\}/);
  const clearOwner = source.match(/function clearOwnedMediaSession\(\) \{([\s\S]*?)\n\s*\}/);
  assert.ok(ensureOwner && clearOwner);
  assert.match(ensureOwner[1], /if \(!mediaSessionOwnerCanBeReacquired\) return null/);
  assert.match(clearOwner[1], /if \(cleared\) mediaSessionOwnerCanBeReacquired = true/);
  assert.match(cleanup[1], /clearOwnedMediaSession\(\)/);
  assert.doesNotMatch(cleanup[1], /ensureMediaSessionOwner\(\)/);
});

test('estados completed e error não são publicados como pausados', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const controller = createAudioPlaybackController();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({ controller, getMediaSession: () => mediaSession, createMetadata: x => ({ ...x }) });
  const engine = createEngine();
  await controller.claim({ queueType: 'title-study', items: [{ title: 'Estudo', subtitle: 'João 3:16' }], playbackEngine: engine });
  assert.equal(mediaSession.playbackState, 'none'); // ready
  await controller.play();
  assert.equal(mediaSession.playbackState, 'playing');
  await controller.pause();
  assert.equal(mediaSession.playbackState, 'paused');
  await controller.resume();
  engine.calls.callbacks.at(-1).onEnded();
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controller.getState().status, 'completed');
  assert.equal(mediaSession.playbackState, 'none');

  const errorController = createAudioPlaybackController();
  const errorSession = createSession();
  createMediaSessionManager({ controller: errorController, getMediaSession: () => errorSession, createMetadata: x => ({ ...x }) });
  await errorController.claim({ queueType: 'title-study', items: [{ title: 'Falha' }], playbackEngine: { ...engine, start: async () => { throw new Error('falha'); } } });
  await errorController.play();
  assert.equal(errorController.getState().status, 'error');
  assert.equal(errorSession.playbackState, 'none');

  const idleController = createAudioPlaybackController();
  const idleSession = createSession();
  createMediaSessionManager({ controller: idleController, getMediaSession: () => idleSession, createMetadata: x => ({ ...x }) });
  assert.equal(idleSession.playbackState, 'none');
  let releaseStart;
  const loadingController = createAudioPlaybackController();
  const loadingSession = createSession();
  createMediaSessionManager({ controller: loadingController, getMediaSession: () => loadingSession, createMetadata: x => ({ ...x }) });
  await loadingController.claim({
    queueType: 'title-study', items: [{ title: 'Carregando', subtitle: 'Salmos 23' }],
    playbackEngine: { ...engine, start: () => new Promise(resolve => { releaseStart = resolve; }) },
  });
  const start = loadingController.play();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(loadingController.getState().status, 'loading');
  assert.equal(loadingSession.playbackState, 'none');
  releaseStart();
  await start;
  await loadingController.stop();
  assert.equal(loadingSession.playbackState, 'none');
});

test('comandos sem fila compartilhada continuam nos handlers da tela bíblica', async () => {
  const { createAudioPlaybackController, createMediaSessionManager } = await loadModules();
  const controller = createAudioPlaybackController();
  const mediaSession = createSession();
  const manager = createMediaSessionManager({ controller, getMediaSession: () => mediaSession, createMetadata: x => ({ ...x }) });
  const calls = [];
  const owner = manager.setHandlers({
    onPlay: () => calls.push('play'), onPause: () => calls.push('pause'),
    onStop: () => calls.push('stop'), onNext: () => calls.push('next-chapter'),
    onPrev: () => calls.push('previous-chapter'),
  });
  manager.setMetadata({ title: 'Gênesis 1:1' }, owner);
  await mediaSession.handlers.get('play')();
  await mediaSession.handlers.get('pause')();
  await mediaSession.handlers.get('stop')();
  await mediaSession.handlers.get('nexttrack')();
  await mediaSession.handlers.get('previoustrack')();
  assert.deepEqual(calls, ['play', 'pause', 'stop', 'next-chapter', 'previous-chapter']);
  assert.equal(controller.getState().status, 'idle');
});
