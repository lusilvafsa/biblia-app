import {
  speak,
  stopSpeech,
  pauseSpeech,
  resumeSpeech,
  isSpeaking
} from '../../utils/speech.js';
import {
  getVoiceSettings,
  VOZ_MASCULINA_PADRAO
} from '../../state/voiceSettings.js';

let nextAndroidSessionId = 0;

function getNativePlugin() {
  if (typeof window === 'undefined') return null;

  const capacitor = window.Capacitor;
  if (!capacitor ||
      typeof capacitor.isNativePlatform !== 'function' ||
      !capacitor.isNativePlatform()) {
    return null;
  }

  return capacitor.Plugins?.MediaNotification || null;
}

function getNarrationSettings() {
  const settings = getVoiceSettings();

  return {
    rate: Number(settings.rate) || 0.85,
    voiceName: settings.voiceURI || VOZ_MASCULINA_PADRAO
  };
}

export function createWebAudioEngine() {
  let generation = 0;
  let currentResolve = null;
  let currentSegment = null;
  let currentCallbacks = null;
  let resumeStart = null;
  let resumeWaiters = [];
  let retryNeeded = false;
  let waitingForResume = false;
  let paused = false;
  let resuming = false;
  let pauseRequestedDuringResume = false;
  let currentItem = null;
  let currentSegmentIndex = -1;
  let interrupted = false;

  function speakSegment(text, token) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const startWaiter = resumeStart;

      const finish = (result, error = null) => {
        if (settled) return;
        settled = true;

        if (currentResolve === finish) currentResolve = null;

        if (token !== generation) {
          resolve('stale');
        } else if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      };

      currentResolve = finish;

      Promise.resolve(speak(text, {
        onStart: () => {
          if (token !== generation || !startWaiter || resumeStart !== startWaiter) return;
          const pending = startWaiter;
          resumeStart = null;
          pending.resolve(true);
        },
        onEnd: () => finish('ended'),
        onError: error => finish(null, error || new Error('Falha na narração.')),
        onInterruption: error => finish(null, error || new Error('Narração interrompida.'))
      })).then(result => {
        if (result === false) {
          finish(null, new Error('Não foi possível iniciar a narração.'));
        }
        // true não conclui o segmento: no navegador, a fala termina
        // somente quando o evento onEnd é disparado.
      }).catch(error => finish(null, error));
    });
  }

  async function run(item, token, callbacks, initialIndex = 0) {
    try {
      for (let index = initialIndex; index < item.segments.length;) {
        if (token !== generation) return;
        if (paused) {
          waitingForResume = true;
          await new Promise(resolve => resumeWaiters.push(resolve));
          waitingForResume = false;
          if (token !== generation) return;
        }

        const segment = item.segments[index];
        currentSegmentIndex = index;
        currentSegment = segment;
        currentCallbacks = callbacks;
        callbacks.onSegment?.(segment, index);

        const result = await speakSegment(segment.text, token);
        if (token !== generation) return;
        if (result === 'retry') continue;
        if (result !== 'ended') return;
        retryNeeded = false;
        callbacks.onSegmentCompleted?.(index);
        index += 1;
        currentSegmentIndex = index;
      }

      if (token === generation) {
        interrupted = false;
        callbacks.onEnded?.();
      }
    } catch (error) {
      if (token !== generation) return;
      if (error?.name === 'SpeechInterruptionError') {
        interrupted = true;
        paused = true;
        retryNeeded = true;
        callbacks.onInterruption?.(error, currentSegmentIndex);
      } else {
        callbacks.onError?.(error);
      }
    }
  }

  async function restartInterruptedSegment() {
    if (!currentItem || !currentCallbacks || currentSegmentIndex < 0) return false;
    const item = currentItem;
    const callbacks = currentCallbacks;
    const index = currentSegmentIndex;
    const token = ++generation;
    const waiter = {};
    waiter.promise = new Promise(resolve => { waiter.resolve = resolve; });
    resumeStart = waiter;
    paused = false;
    retryNeeded = false;
    interrupted = false;

    // Cancela qualquer utterance suspensa antes de emitir outra.
    await stopSpeech('screen-lock-recovery');
    if (token !== generation) return false;
    void run(item, token, callbacks, index);
    const started = await waitForRestartStart(waiter);
    if (!started) {
      if (resumeStart === waiter) resumeStart = null;
      if (token === generation) {
        paused = true;
        retryNeeded = true;
        interrupted = true;
      }
      return false;
    }
    return token === generation;
  }

  function wakeRun() {
    const waiters = resumeWaiters;
    resumeWaiters = [];
    waiters.forEach(resolve => resolve());
  }

  async function waitForRestartStart(waiter) {
    let timeout;
    const started = await Promise.race([
      waiter.promise,
      new Promise(resolve => { timeout = setTimeout(() => resolve(false), 2500); })
    ]);
    clearTimeout(timeout);
    return started;
  }

  return {
    async start(item, options = {}) {
      if (!Array.isArray(item?.segments) || !item.segments.length) {
        throw new Error('Estudo sem segmentos de áudio.');
      }

      const token = ++generation;
      const startIndex = Number.isInteger(options.startSegmentIndex) && options.startSegmentIndex >= 0
        ? options.startSegmentIndex
        : 0;
      if (startIndex >= item.segments.length) throw new RangeError('Índice de segmento fora do estudo.');
      currentItem = item;
      currentSegmentIndex = startIndex;
      interrupted = false;
      paused = false;
      retryNeeded = false;
      currentSegment = null;
      currentCallbacks = options;

      const waiter = {};
      waiter.promise = new Promise(resolve => { waiter.resolve = resolve; });
      resumeStart = waiter;
      void run(item, token, options, startIndex);
      const started = await waitForRestartStart(waiter);
      if (!started) {
        if (resumeStart === waiter) resumeStart = null;
        if (token === generation) {
          generation++;
          paused = true;
          const pending = currentResolve;
          currentResolve = null;
          await stopSpeech('start-timeout');
          pending?.('stale');
        }
      }
      return started && token === generation;
    },

    async pause() {
      if (paused && !resuming) return true;
      paused = true;
      if (resuming) {
        pauseRequestedDuringResume = true;
        resumeStart?.resolve(false);
        resumeStart = null;
      }
      pauseSpeech();
      return true;
    },

    async resume() {
      if (!paused) return true;
      if (resuming) return false;
      if (interrupted) {
        resuming = true;
        try {
          return await restartInterruptedSegment();
        } finally {
          resuming = false;
        }
      }
      resuming = true;
      pauseRequestedDuringResume = false;

      try {
        if (!retryNeeded) {
          const resumed = await resumeSpeech();
          if (pauseRequestedDuringResume) {
            paused = true;
            return false;
          }
          if (resumed) {
            paused = false;
            wakeRun();
            return true;
          }
        }

        if (!currentSegment || !currentCallbacks) {
          return false;
        }

        if (!currentResolve && !retryNeeded && waitingForResume) {
          paused = false;
          wakeRun();
          return true;
        }

        if (!currentResolve && !retryNeeded) return false;

        const previousFinish = currentResolve;
        const restart = {};
        restart.promise = new Promise(resolve => { restart.resolve = resolve; });
        resumeStart = restart;
        paused = false;
        retryNeeded = false;

        if (previousFinish) {
          currentResolve = null;
          await stopSpeech('resume-recovery');
          previousFinish('retry');
        } else {
          wakeRun();
        }

        const started = await waitForRestartStart(restart);
        if (pauseRequestedDuringResume) {
          if (resumeStart === restart) resumeStart = null;
          paused = true;
          retryNeeded = !currentResolve;
          return false;
        }
        if (started) return true;

        if (resumeStart === restart) resumeStart = null;
        paused = true;
        retryNeeded = true;
        const failedRestart = currentResolve;
        if (failedRestart) {
          currentResolve = null;
          await stopSpeech('resume-recovery-timeout');
          failedRestart('retry');
        }
        return false;
      } finally {
        resuming = false;
      }

    },

    pauseDuringResume: true,

    async handleVisibilityRestore() {
      if (!currentResolve || isSpeaking()) return false;
      const finish = currentResolve;
      finish(null, Object.assign(new Error('A narração foi suspensa ao ocultar a página.'), {
        name: 'SpeechInterruptionError',
        code: 'page-hidden'
      }));
      return true;
    },

    async stop() {
      generation++;
      paused = false;
      resuming = false;
      pauseRequestedDuringResume = false;
      retryNeeded = false;
      currentSegment = null;
      currentCallbacks = null;
      currentItem = null;
      currentSegmentIndex = -1;
      interrupted = false;
      resumeStart?.resolve(false);
      resumeStart = null;
      wakeRun();

      const resolveCurrent = currentResolve;
      currentResolve = null;
      resolveCurrent?.('stale');

      await stopSpeech();
      return true;
    }
  };
}

export function createAndroidAudioEngine() {
  let plugin = null;
  let listeners = [];
  let activeSessionId = 0;

  function removeListeners() {
    for (const [eventName, handler] of listeners) {
      window.removeEventListener(eventName, handler);
    }
    listeners = [];
  }

  function listen(eventName, handler) {
    window.addEventListener(eventName, handler);
    listeners.push([eventName, handler]);
  }

  return {
    nativeQueueProgression: true,
    async start(item, options = {}) {
      plugin = getNativePlugin();

      if (!plugin?.startTitleStudyNarration) {
        throw new Error('Plugin nativo de narração de estudos indisponível.');
      }

      if ((!Array.isArray(item?.segments) || !item.segments.length) &&
          (!item?.entry?.key || !Number.isInteger(options.index))) {
        throw new Error('Estudo sem segmentos de áudio.');
      }

      removeListeners();
      activeSessionId = `${Date.now()}-${++nextAndroidSessionId}`;
      const isActiveSession = event => event.detail?.sessionId === activeSessionId;
      listen('media-notification-study-segment-changed', event => {
        if (!isActiveSession(event)) return;
        const segmentIndex = event.detail?.verseIndex;
        if (!Number.isInteger(segmentIndex) || segmentIndex < 0) return;
        if (typeof event.detail?.text !== 'string' && segmentIndex >= item.segments.length) return;
        const segment = typeof event.detail?.text === 'string'
          ? { text: event.detail.text, target: event.detail.target || null }
          : item.segments[segmentIndex];
        if (segment) options.onSegment?.(segment, segmentIndex, event.detail);
      });
      listen('media-notification-study-item-changed', event => {
        if (!isActiveSession(event)) return;
        if (!Number.isInteger(event.detail?.itemIndex) || !event.detail?.studyKey) return;
        options.onStudyChanged?.(event.detail);
      });
      listen('media-notification-study-error', event => {
        if (!isActiveSession(event)) return;
        options.onError?.(new Error(event.detail?.message || 'Falha na narração nativa.'));
      });
      listen('media-notification-study-queue-complete', event => {
        if (isActiveSession(event)) options.onEnded?.();
      });
      listen('media-notification-study-next', event => {
        if (isActiveSession(event)) options.onNext?.();
      });
      listen('media-notification-study-previous', event => {
        if (isActiveSession(event)) options.onPrevious?.();
      });
      listen('media-notification-study-play', event => {
        if (isActiveSession(event)) options.onPlay?.();
      });
      listen('media-notification-study-stopped', event => {
        if (!isActiveSession(event)) return;
        removeListeners();
        options.onStopped?.();
      });
      listen('media-notification-playback-state', event => {
        if (!isActiveSession(event)) return;
        options.onPlaybackState?.(Boolean(event.detail?.playing));
      });

      const settings = getNarrationSettings();

      try {
        await plugin.startTitleStudyNarration({
          title: item.title,
          artist: 'Bíblia de Estudo LS',
          studyOrdinal: options.index,
          studyKey: item.entry?.key || '',
          versionId: item.versionId || '',
          startSegmentIndex: Number.isInteger(options.startSegmentIndex)
            ? options.startSegmentIndex : 0,
          sessionId: activeSessionId,
          rate: settings.rate,
          voiceName: settings.voiceName
        });
        if (window.__nativeNarr) {
          window.__nativeNarr.active = false;
          window.__nativeNarr.paused = false;
        }
        return true;
      } catch (error) {
        removeListeners();
        throw error;
      }
    },

    async pause() {
      if (!plugin?.pauseNarration) return false;
      await plugin.pauseNarration();
      return true;
    },

    async resume() {
      if (!plugin?.resumeNarration) return false;
      await plugin.resumeNarration();
      return true;
    },

    async stop() {
      removeListeners();
      if (plugin?.stop) await plugin.stop();
      return true;
    }
  };
}

export function createSharedAudioEngine() {
  return getNativePlugin()
    ? createAndroidAudioEngine()
    : createWebAudioEngine();
}
