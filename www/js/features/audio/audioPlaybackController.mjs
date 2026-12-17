const initialState = () => ({
  status: 'idle',
  queueType: null,
  title: '',
  subtitle: '',
  studyKey: null,
  index: -1,
  segment: null,
  segmentIndex: -1,
  target: null,
  interrupted: false,
  total: 0,
  canPrevious: false,
  canNext: false
});

export function createAudioPlaybackController() {
  let state = initialState();
  let items = null;
  let source = null;
  let engine = null;
  let generation = 0;
  let operations = Promise.resolve();
  let resumeInProgress = false;

  function enqueue(operation) {
    const result = operations.then(operation);
    operations = result.catch(() => {});
    return result;
  }

  function getLength() {
    return source ? source.length : (items?.length || 0);
  }

  async function getItem(index) {
    if (source) return source.get(index);
    return items?.[index] ?? null;
  }

  function publish() {
    const total = getLength();

    state = {
      ...state,
      total,
      canPrevious: state.index > 0,
      canNext: state.index >= 0 && state.index < total - 1
    };

    for (const listener of listeners) {
      try {
        listener({ ...state });
      } catch (error) {
        console.error('[AudioPlayer] Erro em observador:', error);
      }
    }
  }

  const listeners = new Set();

  function update(item, index, status) {
    const preserveSegment = status === 'playing' &&
      state.index === index && state.title === (item?.title || '') &&
      state.subtitle === (item?.subtitle || '');
    state = {
      ...state,
      status,
      title: item?.title || '',
      subtitle: item?.subtitle || '',
      studyKey: item?.entry?.key || null,
      index,
      segment: preserveSegment ? state.segment : null,
      segmentIndex: preserveSegment ? state.segmentIndex : -1,
      target: preserveSegment ? state.target : null,
      interrupted: false,
      total: getLength()
    };
    publish();
  }

  async function stopEngine() {
    generation++;

    if (engine?.stop) {
      try {
        await engine.stop();
      } catch (error) {
        console.warn('[AudioPlayer] Falha ao parar motor:', error);
      }
    }
  }

  async function startIndex(index, startSegmentIndex = -1) {
    const total = getLength();

    if (!engine || index < 0 || index >= total) return false;

    const selectedEngine = engine;
    const selectedQueueType = state.queueType;
    const requestedGeneration = generation;

    let item;

    try {
      item = await getItem(index);
    } catch (error) {
      if (requestedGeneration === generation && selectedEngine === engine) {
        state = { ...state, status: 'error', segment: null, segmentIndex: -1, target: null };
        publish();
      }
      console.error('[AudioPlayer] Falha ao carregar item:', error);
      return false;
    }

    if (!item || requestedGeneration !== generation ||
        selectedEngine !== engine ||
        selectedQueueType !== state.queueType) {
      return false;
    }

    await stopEngine();

    const currentGeneration = generation;
    update(item, index, 'loading');
    if (Number.isInteger(startSegmentIndex) && startSegmentIndex >= 0) {
      const segment = item.segments?.[startSegmentIndex];
      if (!segment) return false;
      state = {
        ...state,
        segment: { text: segment.text || '', target: segment.target ?? null },
        segmentIndex: startSegmentIndex,
        target: segment.target ?? null
      };
      publish();
    }

    const isCurrent = () =>
      currentGeneration === generation &&
      selectedEngine === engine &&
      state.queueType === selectedQueueType;

    const callbacks = {
      onEnded: () => {
        if (!isCurrent()) return;

        void enqueue(async () => {
          if (!isCurrent() || state.status !== 'playing') return;

          if (selectedEngine.nativeQueueProgression) {
            state = { ...state, status: 'completed', segment: null, segmentIndex: -1, target: null };
            publish();
            return;
          }

          if (index < getLength() - 1) {
            await startIndex(index + 1);
          } else {
            state = { ...state, status: 'completed', segment: null, segmentIndex: -1, target: null };
            publish();
          }
        });
      },

      onError: (error) => {
        if (!isCurrent()) return;

        void enqueue(async () => {
          if (!isCurrent()) return;

          state = { ...state, status: 'error', segment: null, segmentIndex: -1, target: null };
          publish();
          console.error('[AudioPlayer] Erro de reprodução:', error);
        });
      },

      onInterruption: (error, segmentIndex) => {
        if (!isCurrent()) return;
        void enqueue(async () => {
          if (!isCurrent()) return;
          state = {
            ...state,
            status: 'paused',
            interrupted: true,
            segmentIndex: Number.isInteger(segmentIndex) && segmentIndex >= 0
              ? segmentIndex
              : state.segmentIndex
          };
          publish();
          console.warn('[AudioPlayer] Narração Web interrompida; checkpoint preservado.', error);
        });
      },

      onSegmentCompleted: (segmentIndex) => {
        if (!isCurrent()) return;
        state = { ...state, segment: null, segmentIndex: segmentIndex + 1, target: null };
        publish();
      },

      onNext: () => {
        if (!isCurrent() || selectedQueueType !== 'title-study') return;
        void enqueue(async () => {
          if (!isCurrent() || index >= getLength() - 1) return false;
          return startIndex(index + 1);
        });
      },

      onPrevious: () => {
        if (!isCurrent() || selectedQueueType !== 'title-study') return;
        void enqueue(async () => {
          if (!isCurrent()) return false;
          return startIndex(index === 0 ? 0 : index - 1);
        });
      },

      onPlay: () => {
        if (!isCurrent() || selectedQueueType !== 'title-study') return;
        void play();
      },

      onStopped: () => {
        if (!isCurrent()) return;
        void enqueue(async () => {
          if (!isCurrent()) return false;
          generation++;
          items = null;
          source = null;
          engine = null;
          state = initialState();
          publish();
          return true;
        });
      },

      onPlaybackState: (playing) => {
        if (!isCurrent()) return;
        void enqueue(async () => {
          if (!isCurrent()) return;
          const status = playing ? 'playing' : 'paused';
          if (state.status === status) return;
          state = { ...state, status };
          publish();
        });
      }
    };

    callbacks.onStudyChanged = (detail) => {
      if (!isCurrent() || !Number.isInteger(detail?.itemIndex) || !detail?.studyKey) return;
      state = {
        ...state,
        title: detail.title || '',
        subtitle: detail.subtitle || '',
        studyKey: detail.studyKey,
        index: detail.itemIndex,
        segment: null,
        segmentIndex: 0,
        target: null,
        total: getLength()
      };
      publish();
    };

    callbacks.onSegment = (segment, segmentIndex) => {
      if (!isCurrent() || !segment) return;
      state = {
        ...state,
        segment: { text: segment.text || '', target: segment.target ?? null },
        segmentIndex,
        target: segment.target ?? null
      };
      publish();
    };

    try {
      const started = await selectedEngine.start(item, {
        index,
        startSegmentIndex,
        queueType: selectedQueueType,
        onEnded: callbacks.onEnded,
        onError: callbacks.onError,
        onInterruption: callbacks.onInterruption,
        onSegmentCompleted: callbacks.onSegmentCompleted,
        onNext: callbacks.onNext,
        onPrevious: callbacks.onPrevious,
        onPlay: callbacks.onPlay,
        onStopped: callbacks.onStopped,
        onPlaybackState: callbacks.onPlaybackState,
        onSegment: callbacks.onSegment,
        onStudyChanged: callbacks.onStudyChanged
      });

      if (started === false) throw new Error('O mecanismo de fala não confirmou o início.');

      if (!isCurrent()) return false;

      if (state.status === 'loading') update(item, index, 'playing');
      return true;
    } catch (error) {
      if (isCurrent()) {
        state = { ...state, status: 'error', segment: null, segmentIndex: -1, target: null };
        publish();
      }

      console.error('[AudioPlayer] Não foi possível iniciar:', error);
      return false;
    }
  }

  async function claimInternal(options) {
    await stopEngine();

    items = options.items || null;
    source = options.source || null;
    engine = options.playbackEngine;

    state = {
      ...initialState(),
      queueType: options.queueType,
      total: getLength()
    };

    let item;

    try {
      item = await getItem(options.index);
    } catch (error) {
      await stopEngine();
      items = null;
      source = null;
      engine = null;
      state = initialState();
      publish();
      throw error;
    }

    if (!item) {
      await stopEngine();
      items = null;
      source = null;
      engine = null;
      state = initialState();
      publish();
      throw new Error('Não foi possível carregar o item inicial.');
    }

    update(item, options.index, 'ready');
    if (Number.isInteger(options.segmentIndex) && options.segmentIndex >= 0) {
      const segment = item.segments?.[options.segmentIndex];
      if (!segment) {
        await stopEngine();
        items = null;
        source = null;
        engine = null;
        state = initialState();
        publish();
        throw new RangeError('Índice de segmento fora do estudo.');
      }
      state = {
        ...state,
        segment: { text: segment.text || '', target: segment.target ?? null },
        segmentIndex: options.segmentIndex,
        target: segment.target ?? null
      };
      publish();
    }
    return { ...state };
  }

  async function playInternal() {
    if (!getLength() || !engine) return false;
    if (state.status === 'playing') return true;

    if (state.status === 'paused' && engine.resume) {
      return resumeInternal();
    }

    return startIndex(state.index < 0 ? 0 : state.index,
      state.segmentIndex >= 0 ? state.segmentIndex : -1);
  }

  async function pauseInternal() {
    if (state.status !== 'playing' || !engine?.pause) return false;

    try {
      await engine.pause();
      state = { ...state, status: 'paused' };
      publish();
      return true;
    } catch (error) {
      console.error('[AudioPlayer] Falha ao pausar:', error);
      return false;
    }
  }

  async function resumeInternal() {
    if (state.status !== 'paused' || !engine?.resume) return false;

    resumeInProgress = true;
    try {
      const resumed = await engine.resume();
      if (resumed === false) return false;
      state = { ...state, status: 'playing', interrupted: false };
      publish();
      return true;
    } catch (error) {
      console.error('[AudioPlayer] Falha ao retomar:', error);
      return false;
    } finally {
      resumeInProgress = false;
    }
  }

  async function stopInternal() {
    await stopEngine();
    items = null;
    source = null;
    engine = null;
    state = initialState();
    publish();
    return true;
  }

  function claim(options = {}) {
    const {
      queueType,
      index = 0,
      playbackEngine,
      segmentIndex
    } = options;

    if (!['bible', 'title-study'].includes(queueType)) {
      return Promise.reject(new TypeError('Tipo de fila inválido.'));
    }

    const hasItems = Array.isArray(options.items) && options.items.length > 0;
    const hasSource = options.source &&
      Number.isInteger(options.source.length) &&
      options.source.length > 0 &&
      typeof options.source.get === 'function';

    if (Number(hasItems) + Number(Boolean(hasSource)) !== 1) {
      return Promise.reject(new TypeError(
        'Informe uma fila items ou uma fonte source válida.'
      ));
    }

    const total = hasSource ? options.source.length : options.items.length;

    if (!playbackEngine || typeof playbackEngine.start !== 'function') {
      return Promise.reject(new TypeError('Motor de áudio inválido.'));
    }

    if (!Number.isInteger(index) || index < 0 || index >= total) {
      return Promise.reject(new RangeError('Índice inicial fora da fila.'));
    }

    return enqueue(() => claimInternal({
      queueType,
      items: hasItems ? options.items : null,
      source: hasSource ? options.source : null,
      index,
      playbackEngine,
      segmentIndex
    }));
  }

  function play() {
    return enqueue(playInternal);
  }

  function pause() {
    if (resumeInProgress && engine?.pauseDuringResume && typeof engine.pause === 'function') {
      const activeEngine = engine;
      const activeOperation = operations;
      return Promise.resolve(activeEngine.pause())
        .catch(error => {
          console.error('[AudioPlayer] Falha ao pausar durante retomada:', error);
          return false;
        })
        .then(() => activeOperation)
        .then(() => engine === activeEngine && state.status === 'paused');
    }
    return enqueue(pauseInternal);
  }

  function resume() {
    return enqueue(resumeInternal);
  }

  function next() {
    return enqueue(async () => {
      if (state.index < 0 || state.index >= getLength() - 1) return false;
      return startIndex(state.index + 1);
    });
  }

  function previous() {
    return enqueue(async () => {
      if (state.index < 0) return false;
      return startIndex(state.index === 0 ? 0 : state.index - 1);
    });
  }

  function stop() {
    return enqueue(stopInternal);
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('O observador precisa ser uma função.');
    }

    listeners.add(listener);
    listener({ ...state });

    return () => listeners.delete(listener);
  }

  return {
    claim,
    play,
    pause,
    resume,
    next,
    previous,
    stop,
    async checkAfterVisibility() {
      const activeEngine = engine;
      if (state.status !== 'playing' || typeof activeEngine?.handleVisibilityRestore !== 'function') return false;
      return activeEngine.handleVisibilityRestore();
    },
    subscribe,
    getState: () => ({ ...state })
  };
}

export const audioPlaybackController = createAudioPlaybackController();
