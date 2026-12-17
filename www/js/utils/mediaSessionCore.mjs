import { mediaSessionDiagnostics as diagnostics } from './mediaSessionDiagnostics.mjs';

const DEFAULT_TITLE = 'Bíblia de Estudo LS';
const DEFAULT_ARTIST = 'Bíblia em Áudio';

/**
 * Owns the single browser Media Session and gives the shared audio controller
 * priority over screen-specific handlers while a controller queue is active.
 * The factory keeps the integration testable without a real browser.
 */
export function createMediaSessionManager({
  controller,
  getMediaSession = () => globalThis.navigator?.mediaSession || null,
  createMetadata = values => new globalThis.MediaMetadata(values),
  syncNativeNotification = async () => {},
} = {}) {
  if (!controller?.getState || !controller?.subscribe) {
    throw new TypeError('Controlador de áudio compartilhado inválido.');
  }

  let nativeTitle = DEFAULT_TITLE;
  let nativeArtist = DEFAULT_ARTIST;
  let nativePlaying = false;
  let screenMetadata = null;
  let screenHandlers = {};
  let screenOwner = null;
  let screenPlaybackState = 'idle';
  let nextOwnerId = 0;
  let controllerState = controller.getState();

  const activeControllerQueue = () =>
    Boolean(controllerState.queueType && controllerState.status !== 'idle');

  function publishMetadata() {
    const mediaSession = getMediaSession();
    if (!mediaSession) { diagnostics.record('metadata', { available: false, result: 'unavailable' }); return; }

    const values = activeControllerQueue()
      ? {
          title: controllerState.title || DEFAULT_TITLE,
          artist: controllerState.subtitle || (
            controllerState.queueType === 'title-study' ? 'Estudo bíblico' : DEFAULT_ARTIST
          ),
          album: DEFAULT_TITLE,
        }
      : screenMetadata;

    try {
      mediaSession.metadata = values ? createMetadata(values) : null;
      diagnostics.record('metadata', { available: true, result: 'success' });
    } catch (_error) {
      diagnostics.record('metadata', { available: true, result: 'error', error: _error?.name || 'exception' });
      // Alguns navegadores expõem Media Session sem aceitar metadados.
    }
  }

  async function syncNative(playing, title = nativeTitle, artist = nativeArtist) {
    nativePlaying = Boolean(playing);
    nativeTitle = title || DEFAULT_TITLE;
    nativeArtist = artist || DEFAULT_ARTIST;

    // No APK o serviço nativo é a autoridade da fila e já recebe metadados
    // completos ao iniciar cada capítulo ou estudo. Atualizações vindas da
    // Media Session Web poderiam reabrir/atualizar a notificação fora de hora.
    if (activeControllerQueue()) return;

    try {
      await syncNativeNotification(nativePlaying, nativeTitle, nativeArtist);
    } catch (_error) {
      // A reprodução não deve depender da atualização da notificação.
    }
  }

  function callController(action) {
    const current = controller.getState();
    if (!current.queueType || current.status === 'idle') return false;

    if (action === 'play') {
      if (current.status === 'paused') return controller.resume();
      return controller.play();
    }
    if (action === 'pause') return controller.pause();
    if (action === 'stop') return controller.stop();
    if (action === 'next') return controller.next();
    if (action === 'previous') return controller.previous();
    return false;
  }

  const actions = {
    play: 'play',
    pause: 'pause',
    stop: 'stop',
    nexttrack: 'next',
    previoustrack: 'previous',
  };

  function dispatch(action) {
    if (activeControllerQueue()) {
      void callController(actions[action]);
      return;
    }
    const handler = screenHandlers[actions[action]];
    if (typeof handler === 'function') void handler();
  }

  function installHandlers() {
    const mediaSession = getMediaSession();
    if (!mediaSession?.setActionHandler) { diagnostics.record('handlers', { available: Boolean(mediaSession), result: 'unavailable' }); return; }

    for (const action of Object.keys(actions)) {
      try {
        mediaSession.setActionHandler(action, () => dispatch(action));
        diagnostics.record('handler', { action, result: 'success' });
      } catch (_error) {
        diagnostics.record('handler', { action, result: 'error', error: _error?.name || 'exception' });
        // Ações não suportadas variam entre navegadores.
      }
    }
  }

  function publishPlaybackState() {
    const mediaSession = getMediaSession();
    if (mediaSession) {
      try {
        const state = activeControllerQueue() ? controllerState.status : screenPlaybackState;
        mediaSession.playbackState = state === 'playing'
          ? 'playing'
          : state === 'paused' ? 'paused' : 'none';
        diagnostics.record('playback-state', { available: true, playbackState: mediaSession.playbackState, result: 'success' });
      } catch (_error) {
        diagnostics.record('playback-state', { available: true, result: 'error', error: _error?.name || 'exception' });
        // playbackState não é suportado em todos os navegadores.
      }
    }

    // A notificação Android já é atualizada pelo serviço. Este observador
    // só reflete estado no navegador e nunca inicia comandos nativos.
  }

  controller.subscribe(state => {
    controllerState = state;
    publishMetadata();
    publishPlaybackState();
  });
  installHandlers();
  publishMetadata();

  return {
    isSupported() { return Boolean(getMediaSession()); },

    setMetadata({ title, artist, album } = {}, owner) {
      if (!owner || owner !== screenOwner) return false;
      const nextTitle = title || DEFAULT_TITLE;
      const nextArtist = artist || DEFAULT_ARTIST;
      screenMetadata = { title: nextTitle, artist: nextArtist, album: album || DEFAULT_TITLE };
      if (!activeControllerQueue()) {
        publishMetadata();
        void syncNative(nativePlaying, nextTitle, nextArtist);
      }
      return true;
    },

    setPlaybackState(state, owner) {
      if (!owner || owner !== screenOwner) return false;
      screenPlaybackState = state;
      nativePlaying = state === 'playing';
      if (!activeControllerQueue()) {
        publishPlaybackState();
        void syncNative(nativePlaying, nativeTitle, nativeArtist);
      }
      return true;
    },

    setHandlers(handlers = {}) {
      const owner = Object.freeze({ id: ++nextOwnerId });
      screenOwner = owner;
      screenMetadata = null;
      screenPlaybackState = 'idle';
      nativePlaying = false;
      screenHandlers = {
        play: handlers.onPlay,
        pause: handlers.onPause,
        stop: handlers.onStop,
        next: handlers.onNext,
        previous: handlers.onPrev,
      };
      // Browser actions remain bound to this dispatcher. Screen updates can
      // never replace a controller-owned study queue's handlers.
      installHandlers();
      return owner;
    },

    clear(owner) {
      if (!owner || owner !== screenOwner) return false;
      screenOwner = null;
      screenHandlers = {};
      screenMetadata = null;
      screenPlaybackState = 'idle';
      if (activeControllerQueue()) return true;

      nativePlaying = false;
      publishMetadata();
      const mediaSession = getMediaSession();
      if (mediaSession) {
        try { mediaSession.playbackState = 'none'; } catch (_error) {}
      }
      void syncNative(false, DEFAULT_TITLE, DEFAULT_ARTIST);
      return true;
    },
  };
}
