// Visualização independente do texto bíblico e estudo associado ao título.
import { el } from '../../utils/dom.js';
import { navigateTo } from '../../router.js';
import { getTitleEntry, getTitleIndex } from '../../data-access/titleRepository.js';
import { getChapter } from '../../data-access/bibleRepository.js';
import { icons } from '../../components/icons.js';
import { isSpeechSupported } from '../../utils/speech.js';
import { audioPlaybackController } from '../audio/audioPlaybackController.mjs';
import {
  createTitleStudyAudioSource,
  referenceAudioTarget,
  splitStudyParagraphs,
  studyParagraphTarget,
} from '../audio/titleStudyAudioSource.mjs';
import { createSharedAudioEngine } from '../audio/audioEngines.mjs';
import { setAudioTargetHighlight } from '../audio/audioTargetHighlight.mjs';
import {
  readTitleStudyAudioCheckpoint,
  writeTitleStudyAudioCheckpoint,
  clearTitleStudyAudioCheckpoint,
  validateTitleStudyAudioCheckpoint,
} from '../audio/titleStudyAudioCheckpoint.mjs';

function statusText(status) {
  if (status === 'approved') return ['Aprovado editorialmente', 'approved'];
  if (status === 'provisional') return ['Estudo provisório · pendente de revisão editorial', 'provisional'];
  if (status === 'missing') return ['Estudo ainda não disponível', 'missing'];
  return ['Situação editorial não verificada', 'unverified'];
}

function renderPassage(verses, entry) {
  const section = el('section', {
    className: 'title-detail-passage',
    'aria-label': 'Texto bíblico da passagem',
  });

  section.appendChild(el('div', { className: 'title-detail-passage-heading' }, [
    el('h2', {}, 'Texto bíblico'),
    el('span', { className: 'title-detail-passage-reference' }, entry.reference),
  ]));

  const startIndex = entry.startVerseIndex;
  const endIndex = Math.min(Number(entry.endVerse) || verses.length, verses.length);
  const passageVerses = verses.slice(startIndex, endIndex);

  if (!passageVerses.length) {
    section.appendChild(el('p', { className: 'title-detail-passage-error' },
      'Não foi possível localizar o texto desta passagem.'));
    return section;
  }

  const content = el('div', { className: 'title-detail-passage-content' });

  passageVerses.forEach((verse, index) => {
    const verseNumber = startIndex + index + 1;
    content.appendChild(el('p', {
      className: 'title-detail-passage-verse',
      dataset: { audioTarget: `verse-${verseNumber}` },
    }, [
      el('span', { className: 'title-detail-verse-number' }, String(verseNumber)),
      el('span', { className: 'title-detail-verse-text' }, verse),
    ]));
  });

  section.appendChild(content);
  return section;
}

function renderReferences(references) {
  const section = el('section', {
    className: 'title-detail-section',
  });
  section.appendChild(el('h2', {}, 'Referências bíblicas'));
  const list = el('ul', { className: 'title-detail-references' });

  let referenceIndex = 0;
  references.forEach((item) => {
    if (!item || !item.ref) return;
    list.appendChild(el('li', {
      dataset: { audioTarget: referenceAudioTarget(referenceIndex) },
    }, [
      el('strong', {}, item.ref),
      item.explicacao ? el('span', {}, ` — ${item.explicacao}`) : null,
    ]));
    referenceIndex += 1;
  });

  section.appendChild(list);
  return section;
}

export const titleStudyDetailPage = {
  async render(container, params, isCurrent = () => true) {
    container.innerHTML = '<p class="state-message">Carregando passagem e estudo…</p>';

    let entry;
    try {
      entry = await getTitleEntry(params.book, params.chapter, params.verse);
    } catch (error) {
      if (!isCurrent()) return;
      container.innerHTML = `<p class="state-message error">${error.message || 'Não foi possível abrir o estudo.'}</p>`;
      return;
    }

    if (!isCurrent()) return;

    if (!entry) {
      container.innerHTML = '<p class="state-message error">Título não encontrado no índice.</p>';
      return;
    }

    let titleEntries = [];
    let titleIndexError = false;
    try {
      const data = await getTitleIndex();
      if (!Array.isArray(data?.entries)) throw new TypeError('Índice de títulos inválido.');
      titleEntries = data.entries;
    } catch (_error) {
      titleIndexError = true;
    }

    if (!isCurrent()) return;

    const titlePosition = titleEntries.findIndex((item) => item.key === entry.key);
    const navigationUnavailable = titleIndexError || titlePosition < 0;
    let restoredCheckpoint = readTitleStudyAudioCheckpoint();
    let restoredSource = null;
    if (restoredCheckpoint?.studyKey !== entry.key) restoredCheckpoint = null;

    let verses = null;
    let passageError = false;

    try {
      verses = await getChapter(entry.bookIndex, entry.chapterIndex);
    } catch (_error) {
      passageError = true;
    }

    if (!isCurrent()) return;

    if (restoredCheckpoint) {
      try {
        restoredSource = await createTitleStudyAudioSource();
        if (!isCurrent()) return;
        restoredCheckpoint = await validateTitleStudyAudioCheckpoint(
          restoredCheckpoint, entry.key, restoredSource
        );
        if (!isCurrent()) return;
        if (!restoredCheckpoint) throw new Error('Checkpoint inválido');
      } catch (_) {
        clearTitleStudyAudioCheckpoint(entry.key);
        restoredCheckpoint = null;
        restoredSource = null;
      }
    }

    const article = el('article', { className: 'title-detail-page' });
    let displayedEntry = entry;
    let activeAudioSource = restoredSource;
    let studyLoadGeneration = 0;
    let pendingStudyKey = null;
    let titleHeading;

    titleHeading = el('h1', {
      className: 'title-detail-heading',
      dataset: { audioTarget: 'study-title' },
    }, displayedEntry.title);
    const headingRow = el('div', { className: 'title-detail-heading-row' }, [titleHeading]);

    const audioAvailable = isSpeechSupported();
    let playButton = null;
    let stopButton = null;
    let status = null;
    let playbackState = 'idle';
    let resumePending = false;
    let unsubscribeAudio = () => {};
    let highlightedTarget = null;
    let hiddenWhilePlaying = false;
    let removeLifecycleListeners = () => {};

    if (audioAvailable) {
      playButton = el('button', {
        type: 'button',
        className: 'icon-btn title-detail-audio',
        title: 'Ouvir passagem e estudo',
        'aria-label': 'Iniciar narração da passagem e do estudo',
      });
      playButton.innerHTML = icons.listen;

      stopButton = el('button', {
        type: 'button',
        className: 'icon-btn title-detail-audio-stop',
        title: 'Parar narração',
        'aria-label': 'Parar narração',
        disabled: true,
      });
      stopButton.innerHTML = icons.stop;

      headingRow.append(playButton, stopButton);
      status = el('p', {
        className: 'title-detail-audio-status',
        'aria-live': 'polite',
        hidden: true,
      });
    }

    const navigateAfterStoppingAudio = async (path) => {
      if (!isCurrent()) return;

      const current = audioPlaybackController.getState();
      if (current.queueType === 'title-study') {
        clearTitleStudyAudioCheckpoint(current.studyKey || displayedEntry.key);
        restoredCheckpoint = null;

        if (current.status !== 'idle') {
          await audioPlaybackController.stop();
        }
      }

      if (!isCurrent()) return;
      navigateTo(path);
    };

    const navigateToTitle = (target) => {
      if (!target || !isCurrent()) return;
      return navigateAfterStoppingAudio(
        `/indice-titulos/estudo/${target.bookIndex}/${target.chapterIndex}/${target.startVerseIndex}`
      );
    };

    function renderEntryContent(currentEntry, currentVerses) {
      const [label, statusClass] = statusText(currentEntry.status);
      const content = el('div', { className: 'title-detail-content' });
      content.appendChild(el('div', { className: 'title-detail-topline' }, [
        el('span', { className: `title-index-status ${statusClass}` }, label),
        el('span', { className: 'title-detail-reference' }, currentEntry.reference),
      ]));

      if (currentVerses) content.appendChild(renderPassage(currentVerses, currentEntry));
      else content.appendChild(el('p', { className: 'title-detail-unavailable' },
        'Não foi possível carregar o texto bíblico. Você ainda pode tentar abrir a passagem no leitor.'));

      if (!currentEntry.study) {
        content.appendChild(el('p', { className: 'title-detail-unavailable' },
          'O estudo desta passagem ainda não está disponível.'));
      } else {
        const study = currentEntry.study;
        if (study.identificacao) {
          content.appendChild(el('p', {
            className: 'title-detail-identification',
            dataset: { audioTarget: 'identification' },
          }, study.identificacao));
        }

        const fields = [
          ['Explicação', study.explicacao, 'study-explicacao'],
          ['Contexto', study.contexto, 'study-contexto'],
          ['Aplicação', study.aplicacao, 'study-aplicacao'],
          ['Conceitos', study.conceitos, 'study-conceitos'],
        ];
        fields.forEach(([heading, fieldText, target]) => {
          if (typeof fieldText !== 'string' || !fieldText.trim()) return;
          const paragraphs = splitStudyParagraphs(fieldText);
          content.appendChild(el('section', { className: 'title-detail-section' }, [
            el('h2', {}, heading),
            ...paragraphs.map((paragraph, index) => el('p', {
              className: 'title-detail-text',
              dataset: { audioTarget: studyParagraphTarget(target, index, paragraphs.length) },
            }, paragraph)),
          ]));
        });

        if (Array.isArray(study.referencias) && study.referencias.length) {
          content.appendChild(renderReferences(study.referencias));
        }
      }

      if (navigationUnavailable) {
        content.appendChild(el('p', {
          className: 'title-detail-unavailable title-detail-navigation-error',
          role: 'status',
        }, 'Não foi possível carregar a ordem do índice. A navegação entre títulos está indisponível.'));
      }

      const position = titleEntries.findIndex((item) => item.key === currentEntry.key);
      const previous = position > 0 ? titleEntries[position - 1] : null;
      const next = position >= 0 && position < titleEntries.length - 1 ? titleEntries[position + 1] : null;
      content.appendChild(el('div', { className: 'title-detail-actions' }, [
        el('button', {
          type: 'button', className: 'read-btn', disabled: previous ? null : true,
          title: navigationUnavailable ? 'Navegação indisponível' : 'Título anterior',
          onClick: () => navigateToTitle(previous),
        }, 'Título anterior'),
        el('button', {
          type: 'button', className: 'read-btn', disabled: next ? null : true,
          title: navigationUnavailable ? 'Navegação indisponível' : 'Próximo título',
          onClick: () => navigateToTitle(next),
        }, 'Próximo título'),
        el('button', {
          type: 'button', className: 'read-btn read-btn--primary',
          onClick: () => navigateAfterStoppingAudio(`/biblia/${currentEntry.bookIndex}/${currentEntry.chapterIndex}/versiculo/${currentEntry.startVerseIndex}`),
        }, 'Abrir no leitor'),
        el('button', {
          type: 'button', className: 'read-btn', onClick: () => navigateAfterStoppingAudio('/indice-titulos'),
        }, 'Voltar ao índice'),
      ]));
      return content;
    }

    const contentHost = el('div', { className: 'title-detail-content-host' },
      renderEntryContent(displayedEntry, verses));
    article.appendChild(headingRow);
    if (status) article.appendChild(status);
    article.appendChild(contentHost);

    container.replaceChildren(article);

    if (!audioAvailable) return;

    function clearHighlights() {
      highlightedTarget = setAudioTargetHighlight(article, null, highlightedTarget);
    }

    function highlightTarget(target) {
      highlightedTarget = setAudioTargetHighlight(article, target, highlightedTarget);
    }

    function updateAudioControls() {
      const playing = playbackState === 'playing';
      playButton.innerHTML = playing ? icons.pause : icons.listen;
      playButton.classList.toggle('playing', playing);
      playButton.title = playing ? 'Pausar narração' : resumePending
        ? 'Retomando narração…'
        : playbackState === 'paused' ? 'Continuar narração' : 'Ouvir passagem e estudo';
      playButton.setAttribute('aria-label', playButton.title);
      stopButton.disabled = !['playing', 'paused', 'loading', 'ready'].includes(playbackState);
    }

    async function syncDisplayedStudy(state) {
      const requestedKey = state.studyKey;
      if (!requestedKey || requestedKey === displayedEntry.key || pendingStudyKey === requestedKey) return;
      const requestId = ++studyLoadGeneration;
      pendingStudyKey = requestedKey;
      try {
        if (!activeAudioSource) activeAudioSource = await createTitleStudyAudioSource();
        if (!isCurrent() || requestId !== studyLoadGeneration) return;
        const item = await activeAudioSource.get(state.index);
        const current = audioPlaybackController.getState();
        if (!isCurrent() || requestId !== studyLoadGeneration ||
            item?.entry?.key !== requestedKey || current.studyKey !== requestedKey) return;

        clearHighlights();
        displayedEntry = item.entry;
        titleHeading.textContent = displayedEntry.title;
        contentHost.replaceChildren(renderEntryContent(displayedEntry, item.verses));
        pendingStudyKey = null;
        applyAudioState(current);
      } catch (error) {
        if (!isCurrent() || requestId !== studyLoadGeneration) return;
        pendingStudyKey = null;
        status.hidden = false;
        status.textContent = error.message || 'Não foi possível atualizar o estudo atual.';
      }
    }

    function applyAudioState(state) {
      if (!isCurrent()) {
        unsubscribeAudio();
        return;
      }
      const stateHasStudyIdentity = typeof state.studyKey === 'string' && state.studyKey.length > 0;
      const sameStudy = state.queueType === 'title-study' && (stateHasStudyIdentity
        ? state.studyKey === displayedEntry.key
        : state.subtitle === displayedEntry.reference && state.title === displayedEntry.title);
      if (state.queueType === 'title-study' && stateHasStudyIdentity && !sameStudy) {
        clearHighlights();
        playbackState = state.status === 'playing' ? 'playing' : 'loading';
        status.hidden = false;
        status.textContent = 'Carregando o estudo atual da narração…';
        updateAudioControls();
        void syncDisplayedStudy(state);
        return;
      }
      if (sameStudy && pendingStudyKey) {
        studyLoadGeneration++;
        pendingStudyKey = null;
      }
      playbackState = sameStudy ? state.status : 'idle';
      status.hidden = !sameStudy || state.status === 'idle';
      status.textContent = !sameStudy ? '' : resumePending && state.status === 'paused'
        ? 'Retomando narração…'
        : state.interrupted && state.status === 'paused'
          ? 'Narração interrompida. Toque em continuar para retomar do último segmento.'
        : ({
        loading: 'Carregando estudo…',
        ready: 'Estudo pronto para reproduzir.',
        playing: `Reproduzindo estudo · ${state.index + 1} de ${state.total}`,
        paused: 'Narração pausada.',
        completed: 'Estudo concluído.',
        error: 'Não foi possível reproduzir o estudo.',
      }[state.status] || '');
      if (!sameStudy || ['idle', 'completed', 'error'].includes(state.status) || !state.target) {
        clearHighlights();
      } else {
        highlightTarget(state.target);
      }
      updateAudioControls();
      if (sameStudy && state.status === 'completed') clearTitleStudyAudioCheckpoint(displayedEntry.key);
      else if (sameStudy && state.status === 'error') clearTitleStudyAudioCheckpoint(displayedEntry.key);
      else if (sameStudy && Number.isInteger(state.segmentIndex) && state.segmentIndex >= 0) {
        writeTitleStudyAudioCheckpoint({
          studyKey: displayedEntry.key,
          queueType: 'title-study',
          itemIndex: state.index,
          segmentIndex: state.segmentIndex,
          target: state.target ?? null,
          status: state.interrupted ? 'interrupted' : state.status,
          timestamp: Date.now()
        });
      }
    }

    unsubscribeAudio = audioPlaybackController.subscribe(applyAudioState);
    if (restoredCheckpoint) {
      playbackState = 'paused';
      status.hidden = false;
      status.textContent = 'Narração interrompida. Toque em continuar para retomar do último segmento.';
      highlightTarget(restoredCheckpoint.target);
      updateAudioControls();
    }

    const reconcileVisiblePlayback = () => {
      if (!hiddenWhilePlaying) return;
      hiddenWhilePlaying = false;
      void audioPlaybackController.checkAfterVisibility().then(() => {
        if (isCurrent()) applyAudioState(audioPlaybackController.getState());
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const current = audioPlaybackController.getState();
        hiddenWhilePlaying = current.queueType === 'title-study' && current.status === 'playing';
        if (hiddenWhilePlaying && current.segmentIndex >= 0) {
          writeTitleStudyAudioCheckpoint({
            studyKey: current.studyKey || displayedEntry.key, queueType: 'title-study', itemIndex: current.index,
            segmentIndex: current.segmentIndex, target: current.target ?? null,
            status: 'interrupted', timestamp: Date.now()
          });
        }
        return;
      }
      reconcileVisiblePlayback();
    };
    const onPageHide = () => {
      const current = audioPlaybackController.getState();
      hiddenWhilePlaying = current.queueType === 'title-study' && current.status === 'playing';
      if (current.queueType === 'title-study' && current.segmentIndex >= 0) {
        writeTitleStudyAudioCheckpoint({
          studyKey: current.studyKey || displayedEntry.key, queueType: 'title-study', itemIndex: current.index,
          segmentIndex: current.segmentIndex, target: current.target ?? null,
          status: 'interrupted', timestamp: Date.now()
        });
      }
    };
    const onPageShow = () => {
      reconcileVisiblePlayback();
      if (isCurrent()) applyAudioState(audioPlaybackController.getState());
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    removeLifecycleListeners = () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
    if (typeof MutationObserver !== 'undefined') {
      const viewObserver = new MutationObserver(() => {
        if (article.isConnected) return;
        clearHighlights();
        unsubscribeAudio();
        removeLifecycleListeners();
        viewObserver.disconnect();
      });
      viewObserver.observe(container, { childList: true });
    }

    playButton.addEventListener('click', async () => {
      const state = audioPlaybackController.getState();
      if (state.queueType === 'title-study' && (state.studyKey
        ? state.studyKey === displayedEntry.key
        : state.title === displayedEntry.title && state.subtitle === displayedEntry.reference)) {
        if (state.status === 'playing' || resumePending) {
          await audioPlaybackController.pause();
        } else if (state.status === 'paused') {
          resumePending = true;
          status.hidden = false;
          status.textContent = 'Retomando narração…';
          updateAudioControls();
          try {
            await audioPlaybackController.resume();
          } finally {
            resumePending = false;
            if (isCurrent()) applyAudioState(audioPlaybackController.getState());
          }
        } else {
          await audioPlaybackController.play();
        }
        return;
      }

      if (restoredCheckpoint && restoredSource) {
        try {
          const index = restoredSource.indexOf(displayedEntry.key);
          if (index < 0) throw new Error('Estudo não encontrado para retomada.');
          await audioPlaybackController.claim({
            queueType: 'title-study', source: restoredSource, index,
            segmentIndex: restoredCheckpoint.segmentIndex,
            playbackEngine: createSharedAudioEngine(),
          });
          restoredCheckpoint = null;
          await audioPlaybackController.play();
        } catch (error) {
          if (!isCurrent()) return;
          status.textContent = error.message || 'Não foi possível retomar do segmento salvo.';
          status.hidden = false;
        }
        return;
      }

      try {
        const source = await createTitleStudyAudioSource();
        if (!isCurrent()) return;
        activeAudioSource = source;
        const index = source.indexOf(displayedEntry.key);
        if (index < 0) throw new Error('Estudo não encontrado na fonte de áudio.');
        await audioPlaybackController.claim({
          queueType: 'title-study',
          source,
          index,
          playbackEngine: createSharedAudioEngine(),
        });
        await audioPlaybackController.play();
      } catch (error) {
        if (!isCurrent()) return;
        status.textContent = error.message || 'Não foi possível iniciar a narração.';
        status.hidden = false;
      }
    });

    stopButton.addEventListener('click', () => {
      const current = audioPlaybackController.getState();
      if (current.queueType === 'title-study') {
        clearTitleStudyAudioCheckpoint(current.studyKey || displayedEntry.key);
        restoredCheckpoint = null;
        void audioPlaybackController.stop();
      }
    });
  },
};
