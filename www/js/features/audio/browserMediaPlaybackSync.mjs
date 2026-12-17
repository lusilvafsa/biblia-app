import { audioPlaybackController } from './audioPlaybackController.mjs';
import { mediaSessionDiagnostics as diagnostics } from '../../utils/mediaSessionDiagnostics.mjs';
const startKeepAlive = async () => {
  const module = await import('../../utils/keepAlive.js');
  return module.startKeepAlive();
};
const stopKeepAlive = async () => {
  const module = await import('../../utils/keepAlive.js');
  return module.stopKeepAlive();
};

function isCapacitorNative() {
  try {
    const capacitor = globalThis.Capacitor;
    if (!capacitor) return false;
    if (typeof capacitor.isNativePlatform === 'function') {
      return capacitor.isNativePlatform() === true;
    }
    return capacitor.isNative === true;
  } catch (_error) {
    return true;
  }
}

export function createBrowserMediaPlaybackSync({
  controller = audioPlaybackController,
  start = startKeepAlive,
  stop = stopKeepAlive,
  isNative = isCapacitorNative
} = {}) {
  let cleanup = null;

  return function initialize() {
    if (cleanup) return cleanup;
    let native = false;
    try {
      native = isNative() === true;
    } catch (_error) {
      native = true;
    }
    if (native) {
      cleanup = () => {};
      return cleanup;
    }

    let generation = 0;
    let ownedActive = false;
    let startPending = false;
    let desiredPlaying = false;
    let attemptedThisPlay = false;
    let disposed = false;

    const stopOwned = () => {
      generation += 1;
      desiredPlaying = false;
      const shouldStop = ownedActive || startPending;
      startPending = false;
      if (!shouldStop) return;
      diagnostics.record('keepAlive-stop-attempt', { queueType: 'title-study', status: 'stopping' });
      ownedActive = false;
      try {
        Promise.resolve(stop()).then(() => diagnostics.record('keepAlive-stop-result', { result: 'success' })).catch(error => diagnostics.record('keepAlive-stop-result', { result: 'error', error: error?.name || 'exception' }));
      } catch (_error) {
        diagnostics.record('keepAlive-stop-result', { result: 'error', error: _error?.name || 'exception' });
        // O auxiliar não pode interromper o controlador de reprodução.
      }
    };

    const onState = (state) => {
      if (disposed) return;
      diagnostics.record('queue-state', { queueType: state?.queueType ?? null, status: state?.status ?? null });
      if (state?.queueType !== 'title-study') {
        attemptedThisPlay = false;
        stopOwned();
        return;
      }

      if (state.status === 'playing') {
        desiredPlaying = true;
        if (ownedActive || startPending || attemptedThisPlay) return;
        attemptedThisPlay = true;
        diagnostics.record('keepAlive-start-attempt', { queueType: state.queueType, status: state.status });
        const currentGeneration = ++generation;
        startPending = true;
        let result;
        try {
          result = start();
        } catch (_error) {
          diagnostics.record('keepAlive-start-result', { result: 'error', error: _error?.name || 'exception' });
          startPending = false;
          return;
        }
        Promise.resolve(result).then((started) => {
          if (started !== true) {
            diagnostics.record('keepAlive-start-result', { started: false, result: 'not-started' });
            if (currentGeneration === generation) startPending = false;
            return;
          }
          if (disposed || currentGeneration !== generation) {
            if (!desiredPlaying && !ownedActive && !startPending) {
              diagnostics.record('keepAlive-stop-attempt', { queueType: 'title-study', status: 'stale-start' });
              try {
                Promise.resolve(stop()).then(() => diagnostics.record('keepAlive-stop-result', { result: 'success' })).catch(error => diagnostics.record('keepAlive-stop-result', { result: 'error', error: error?.name || 'exception' }));
              } catch (_error) {
                diagnostics.record('keepAlive-stop-result', { result: 'error', error: _error?.name || 'exception' });
                // Falha isolada do auxiliar.
              }
            }
            return;
          }
          startPending = false;
          ownedActive = true;
          diagnostics.record('keepAlive-start-result', { started: true, result: 'success' });
        }).catch(() => {
          diagnostics.record('keepAlive-start-result', { result: 'error', error: 'rejection' });
          if (currentGeneration === generation) startPending = false;
        });
        return;
      }

      if (['paused', 'idle', 'completed', 'error'].includes(state.status)) {
        attemptedThisPlay = false;
        stopOwned();
      } else if (state.status === 'loading' || state.status === 'ready') {
        attemptedThisPlay = false;
      }
      // loading/ready não iniciam keepAlive.
    };

    try {
      const unsubscribe = controller.subscribe(onState);
      cleanup = () => {
        if (disposed) return;
        disposed = true;
        stopOwned();
        try {
          unsubscribe?.();
        } catch (_error) {
          // Cleanup permanece seguro mesmo se a inscrição já foi removida.
        }
      };
    } catch (_error) {
      cleanup = () => {};
    }
    return cleanup;
  };
}

const initializeBrowserMediaPlaybackSync = createBrowserMediaPlaybackSync();
let applicationCleanup = null;

export function initBrowserMediaPlaybackSync() {
  if (!applicationCleanup) applicationCleanup = initializeBrowserMediaPlaybackSync();
  return applicationCleanup;
}
