import { VOZ_MASCULINA_PADRAO } from '../../state/voiceSettings.js';
import { referenciaParaFala } from '../../utils/bibleReferenceSpeech.js';
// Tela: leitura de um capítulo — texto, seleção de versículo, controles de
// fonte e narrativa em voz alta (TTS) com destaque do versículo atual.
//
// Sistema de narrativa (pausar/continuar/parar):
// A Web Speech API tem pause()/resume() nativos, mas eles são conhecidos
// por serem pouco confiáveis entre navegadores (especialmente Chrome no
// Android, onde a fala pode travar de vez após um pause()). Por isso, em
// vez de usar pause()/resume() nativos, a narrativa é lida um versículo
// por vez (já era assim) e "pausar" simplesmente para a fala atual sem
// avançar o índice do versículo — "continuar" retoma a partir do mesmo
// versículo em que parou. É uma granularidade de versículo, não de
// palavra exata, mas é 100% confiável em qualquer navegador, o que importa
// mais do que a precisão de retomar no meio exato de uma frase.
import { qs, el } from '../../utils/dom.js';
import { icons } from '../../components/icons.js';
import { toast } from '../../utils/toast.js';
import { navigateTo } from '../../router.js';
import { getBook, getChapter, getChapterExtras, getAllBooks } from '../../data-access/bibleRepository.js';
import { progressRepository } from '../../data-access/progressRepository.js';
import { statsRepository } from '../../data-access/statsRepository.js';
import { getItem, setItem, STORAGE_KEYS } from '../../utils/storage.js';
import { speak, stopSpeech, isSpeechSupported } from '../../utils/speech.js';
import { planProgressRepository } from '../../data-access/planProgressRepository.js';
import { getVoiceSettings, setVoiceSettings } from '../../state/voiceSettings.js';
import { setHeaderTitle } from '../../state/header.js';
import { attachSelectionToolbar } from './selectionToolbar.js';
import { showVerseExplanation } from './verseExplanation.js';
import { openVerseNoteEditor } from './verseNote.js';
import { openDiaryPicker } from '../diary/diaryPicker.js';
import { getVerseCommentary } from '../../../data/verseCommentary.js';
import { TITLE_STUDIES } from '../../../data/titleStudies.js';
import { audioPlaybackController } from '../audio/audioPlaybackController.mjs';

// Texto curto da explicação para ser lido depois do versículo (vazio se a opção estiver desligada
// ou se o versículo não tiver explicação).
function explicacaoParaFala(bookIdx, chapterIdx, verseIdx) {
  if (getVoiceSettings().readExplanations !== true) return '';
  const e = getVerseCommentary(bookIdx, chapterIdx, verseIdx);
  const texto = e && typeof e.explicacao === 'string' ? e.explicacao.replace(/\s+/g, ' ').trim() : '';
  return texto ? ' Explicação: ' + texto : '';
}

// Prepara o estudo completo para ser narrado ao final da passagem.
function separarConceitos(texto) {
  return String(texto || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\.\s+(?=[A-ZÀ-Ú][^:]{1,70}:)/u)
    .map((item) => item.trim().replace(/[.]$/, ''))
    .filter(Boolean);
}

function estudoCompletoParaFala(bookIdx, chapterIdx, verseIdx, verseCount, chapterTitles) {
  if (getVoiceSettings().readTitleStudies !== true) return '';

  const starts = Object.keys(chapterTitles || {})
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1)
    .sort((a, b) => a - b);

  const verseNumber = verseIdx + 1;
  let start = 0;

  for (const n of starts) {
    if (n > verseNumber) break;
    start = n;
  }

  if (!start) return '';

  const nextStart = starts.find((n) => n > start);
  const end = nextStart ? nextStart - 1 : verseCount;

  if (verseNumber !== end) return '';

  const study = TITLE_STUDIES[`${bookIdx}-${chapterIdx}-${start - 1}`];
  if (!study) return '';

  const parts = [];
  const add = (label, value) => {
    if (typeof value === 'string' && value.trim()) {
      parts.push(`${label}: ${value.replace(/\s+/g, ' ').trim()}`);
    }
  };

  const identificacaoFalada = (study.identificacao || '').replace(
    /^(.+?)\s+(\d+):(\d+)\s*[–—-]\s*(\d+)\s*[—–-]\s*(.+)$/,
    '$1, capítulo $2, versículos $3 a $4. $5'
  );

  add('Estudo da passagem', identificacaoFalada);
  add('Explicação', study.explicacao);
  add('Contexto bíblico', study.contexto);
  add('Aplicação', study.aplicacao);
  const conceitos = separarConceitos(study.conceitos);
  if (conceitos.length) {
    parts.push('Conceitos importantes. ' + conceitos.join('. '));
  }

  if (Array.isArray(study.referencias) && study.referencias.length) {
    const refs = study.referencias
      .filter((r) => r && typeof r.ref === 'string' && typeof r.explicacao === 'string')
      .map((r) => `${referenciaParaFala(r.ref)}: ${r.explicacao.replace(/\s+/g, ' ').trim()}`)
      .filter((s) => s.trim());

    if (refs.length) {
      parts.push('Referências bíblicas relacionadas: ' + refs.join('. '));
    }
  }

  return parts.join('. ').replace(/\s+/g, ' ').trim();
}

// Bloco com a explicação curta, mostrado sob o versículo quando a opção está ligada.
// Fica fora da lista de versículos (verseEls), então não altera seleção, destaque nem narração.
function criarNotaDeExplicacao(bookIdx, chapterIdx, verseIdx, ajustes) {
  if (getVoiceSettings().showExplanations !== true) return null;
  const e = getVerseCommentary(bookIdx, chapterIdx, verseIdx);
  const texto = e && typeof e.explicacao === 'string' ? e.explicacao.replace(/\s+/g, ' ').trim() : '';
  if (!texto) return null;
  const caixa = document.createElement('div');
  caixa.className = 'verse-note';
  caixa.style.cssText = 'margin:2px 0 14px 12px;padding:8px 12px;border-left:3px solid var(--gold);' +
    'background:rgba(201,169,110,.08);border-radius:0 8px 8px 0;user-select:none;-webkit-user-select:none;' +
    'font-size:' + Math.round((ajustes.fontSize || 18) * 0.85) + 'px;line-height:' + String(ajustes.lineHeight || 1.6) + ';';
  const rotulo = document.createElement('strong');
  rotulo.textContent = 'Explicação: ';
  rotulo.style.color = 'var(--gold)';
  caixa.append(rotulo, document.createTextNode(texto));
  return caixa;
}
import { showChapterExplanation } from './chapterExplanation.js';
import { openExternalExplanation } from '../../utils/externalExplain.js';
import { shareText } from '../../utils/share.js';
import { shareElementAsImage } from '../../utils/nativeExport.js';
import { abrirImagemDoVersiculo } from '../../utils/verseImage.js';
import { supabase } from '../../supabaseClient.js';
import { usuarioAtual } from '../../supabaseAuth.js';
import { highlightRepository, HIGHLIGHT_COLORS } from '../../data-access/highlightRepository.js';
import { favoritesRepository } from '../../data-access/favoritesRepository.js';
import { requestWakeLock, releaseWakeLock, setupWakeLockReacquire } from '../../utils/wakeLock.js';
import { startKeepAlive, stopKeepAlive } from '../../utils/keepAlive.js';
import {
  isMediaSessionSupported,
  setMediaSessionMetadata,
  setMediaSessionPlaybackState,
  setMediaSessionHandlers,
  clearMediaSession,
} from '../../utils/mediaSession.js';

const DEFAULT_SETTINGS = { fontSize: 18, lineHeight: 1.8 };
const MIN_FONT = 12;
const MAX_FONT = 32;
const VERSE_PAUSE_MS = 450; // pausa natural entre versículos

// Sinaliza para a PRÓXIMA renderização do leitor que ela deve iniciar a
// narrativa automaticamente (usado no avanço automático de capítulo e em
// "Continuar leitura" a partir da Home). Módulo é singleton, então esse
// valor sobrevive à troca de rota; cada render() consome e limpa o valor.
let pendingAutoStart = null; // { verse: number } | null

export function requestAutoStart(verseIndex = 0) {
  pendingAutoStart = { verse: verseIndex };
}

function loadReaderSettings() {
  const saved = getItem(STORAGE_KEYS.settings, {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

function saveReaderSettings(settings) {
  setItem(STORAGE_KEYS.settings, settings);
}

function template() {
  return `
    <div class="read-header">
      <div class="read-subtitle" id="readSubtitle"></div>
      <div class="read-toolbar">
        <button class="tool-btn" id="btnPlayPause" title="Iniciar leitura" aria-label="Iniciar leitura">${icons.listen}</button>
        <button class="tool-btn" id="btnStop" title="Parar leitura" aria-label="Parar leitura" disabled>${icons.stop}</button>
        <button class="tool-btn speed-icon-only" id="btnSpeed" title="Velocidade da narração" aria-label="Velocidade da narração">
          ⚡ <span id="btnSpeedLabel" aria-hidden="true"></span>
        </button>
        <button class="tool-btn" id="btnSleep" title="Temporizador para dormir" aria-label="Temporizador para dormir">🌙</button>
        <button class="tool-btn assistant-chapter-btn" id="btnExplainChapter" title="Estudo do capitulo com IA" aria-label="Pedir estudo do capitulo ao Assistente">${icons.angel}</button>
      </div>
    </div>
    <div id="readContent" class="read-content"></div>
    <div class="read-controls">
      <button class="read-btn" id="btnPrevChapter">◀ Anterior</button>
      <button class="read-btn" id="btnChapterList">Capítulos</button>
      <button class="read-btn" id="btnNextChapter">Próximo ▶</button>
    </div>
  `;
}

export const readerPage = {
  async render(container, params, isCurrent = () => true) {
    if (!isCurrent()) return;

    const bookIndex = Number(params.book);
    const chapterIndex = Number(params.chapter);
    const requestedVerse = Number(params.verse);
    let settings = loadReaderSettings();

    container.innerHTML = '<div class="state-message">Carregando capítulo...</div>';

    let book, verses, chapterExtras;
    try {
      [book, verses, chapterExtras] = await Promise.all([
        getBook(bookIndex),
        getChapter(bookIndex, chapterIndex),
        getChapterExtras(bookIndex, chapterIndex),
      ]);
      if (!isCurrent()) return;
      statsRepository.registerActivityToday();
    } catch (err) {
      if (!isCurrent()) return;
      container.innerHTML = `<div class="state-message error">Capítulo não encontrado.</div>`;
      return;
    }

    if (!isCurrent()) return;
    container.innerHTML = template();

    // Reposiciona a barra original no cabeçalho somente em paisagem.
    // O placeholder preserva a posição original para restauração.
    const readToolbar = qs('.read-toolbar', container);
    const toolbarHome = document.createComment('read-toolbar-home');
    const appHeader = document.querySelector('.app-header');
    const headerActions = qs('#headerActions');
    const bookTitle = qs('#headerTitle');
    const readSubtitle = qs('#readSubtitle', container);
    const subtitleHome = document.createComment('read-subtitle-home');
    const bookGroup = document.createElement('div');

    bookGroup.className = 'reader-header-book';
    readToolbar.parentNode.insertBefore(toolbarHome, readToolbar);
    readSubtitle.parentNode.insertBefore(subtitleHome, readSubtitle);
    appHeader.insertBefore(bookGroup, bookTitle);
    bookGroup.appendChild(bookTitle);
    bookGroup.appendChild(readSubtitle);

    const landscapeQuery = window.matchMedia('(orientation: landscape)');
    document.body.classList.add('reader-header-active');

    function restoreReadToolbar() {
      if (toolbarHome.parentNode) {
        toolbarHome.parentNode.insertBefore(readToolbar, toolbarHome);
      }
      document.body.classList.remove('reader-toolbar-landscape');
    }

    function restoreBookGroup() {
      if (appHeader && bookGroup.parentNode) {
        appHeader.insertBefore(bookTitle, bookGroup);
        bookGroup.remove();
      }
      if (subtitleHome.parentNode) {
        subtitleHome.parentNode.insertBefore(readSubtitle, subtitleHome);
      }
      document.body.classList.remove('reader-header-active');
    }

    function syncReadToolbarPosition() {
      if (!isCurrent()) return;

      if (landscapeQuery.matches && appHeader && headerActions) {
        appHeader.insertBefore(bookGroup, readToolbar.parentNode === appHeader ? readToolbar : headerActions);
        appHeader.insertBefore(readToolbar, headerActions);
        document.body.classList.add('reader-toolbar-landscape');
      } else {
        restoreReadToolbar();
      }
    }

    setHeaderTitle(book.name);
    readSubtitle.textContent = `Capítulo ${chapterIndex + 1}`;

    const readContent = qs('#readContent', container);
    const verseEls = [];
    const selecionados = new Set();

    function limparSelecao() {
      selecionados.clear();
      verseEls.forEach((v) => v.classList.remove('selected'));
    }

    function abrirBarra(rect) {
      if (!showToolbarForVerse) return;
      const indices = Array.from(selecionados).sort((a, b) => a - b);
      if (!indices.length) {
        if (fecharBarra) fecharBarra();
        return;
      }
      const primeiro = indices[0];
      const cores = indices.map((i) => highlightRepository.get(bookIndex, chapterIndex, i));
      const corComum = cores.every((cor) => cor && cor === cores[0]) ? cores[0] : null;
      let favorito = false;
      try {
        favorito = indices.every((i) => favoritesRepository.isFavorite(bookIndex, chapterIndex, i));
      } catch (e) {
        favorito = false;
      }
      const contexto = { verseIndex: primeiro, verseIndexes: indices, currentColor: corComum, isFavorite: favorito };
      if (indices.length === 1) {
        contexto.openFullExplanation = () => showVerseExplanation({
          bookIndex,
          bookName: book.name,
          chapterIndex,
          verseIndex: primeiro,
          verseText: verses[primeiro],
          onHighlightChange: (colorId) => {
            const cor = colorId ? HIGHLIGHT_COLORS.find((x) => x.id === colorId) : null;
            if (verseEls[primeiro]) {
              verseEls[primeiro].style.background = cor ? cor.hex + '33' : '';
              verseEls[primeiro].style.fontWeight = cor ? '700' : '';
            }
          },
        });
      }
      showToolbarForVerse(rect, indices.map((i) => verses[i]).join(' '), contexto);
    }
    let showToolbarForVerse = null;
    let fecharBarra = null;
    // Títulos de passagem (opcionais): data/titles/<livro>.json
    let chapterTitles = {};
    try {
      window.__titlesCache = window.__titlesCache || {};
      if (!window.__titlesCache[bookIndex]) {
        const resp = await fetch('data/titles/' + bookIndex + '.json');
        window.__titlesCache[bookIndex] = resp.ok ? await resp.json() : {};
      }
      chapterTitles = window.__titlesCache[bookIndex][String(chapterIndex + 1)] || {};
    } catch (e) {
      chapterTitles = {};
    }
    if (!isCurrent()) return;
    const showTitles = getVoiceSettings().readTitles !== false;

    // Identifica o início de cada passagem para posicionar seu estudo no final.
    const titleStarts = Object.keys(chapterTitles)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1)
      .sort((a, b) => a - b);

    const showTitleStudies = getVoiceSettings().showTitleStudies === true;


    function appendChapterExtras(position) {
      chapterExtras
        .filter((item) => item && item.aposVersiculo === position && item.texto)
        .forEach((item) => {
          const tipo = item.tipo;
          const classe = `onbv-extra onbv-extra-${tipo}`;
          let elemento;

          if (tipo === 's1') {
            elemento = el('h3', { className: classe }, item.texto);
            elemento.style.cssText =
              'margin:22px 0 10px;font-size:' + Math.round(settings.fontSize * 1.05) +
              'px;font-weight:700;color:var(--gold);';
          } else if (tipo === 'd') {
            elemento = el('div', { className: classe }, item.texto);
            elemento.style.cssText =
              'margin:8px 0 14px;padding:8px 12px;font-style:italic;' +
              'font-size:' + Math.round(settings.fontSize * 0.9) +
              'px;color:var(--text-secondary);background:rgba(201,169,110,.07);' +
              'border-radius:8px;';
          } else if (tipo === 'sp') {
            elemento = el('div', { className: classe }, item.texto);
            elemento.style.cssText =
              'margin:14px 0 4px;font-size:' + Math.round(settings.fontSize * 0.85) +
              'px;font-weight:700;color:var(--gold);';
          } else if (tipo === 'qa') {
            elemento = el('div', { className: classe }, item.texto);
            elemento.style.cssText =
              'margin:14px 0 6px;font-size:' + Math.round(settings.fontSize * 0.85) +
              'px;font-style:italic;font-weight:600;color:var(--text-secondary);';
          } else if (tipo === 'lh') {
            elemento = el('div', { className: classe }, item.texto);
            elemento.style.cssText =
              'margin:14px 0 6px;font-size:' + Math.round(settings.fontSize * 0.9) +
              'px;font-weight:700;color:var(--text-secondary);';
          } else {
            return;
          }

          readContent.appendChild(elemento);
        });
    }

    appendChapterExtras(0);

    verses.forEach((text, idx) => {
      const p = el('p', { className: 'verse-line' }, [
        el('sup', { className: 'verse-num' }, String(idx + 1)),
        document.createTextNode(' ' + text),
      ]);
      p.style.fontSize = settings.fontSize + 'px';
      p.style.lineHeight = String(settings.lineHeight);
      const savedColor = highlightRepository.get(bookIndex, chapterIndex, idx);
      if (savedColor) {
        const corInfo = HIGHLIGHT_COLORS.find((c) => c.id === savedColor);
        if (corInfo) { p.style.background = corInfo.hex + '33'; p.style.fontWeight = '700'; }
      }
      p.addEventListener('click', () => {
        // Evita conflitar com uma seleção de texto (arrastar para
        // selecionar um trecho).
        if (window.getSelection().toString().length > 0) return;

        // Marca o versículo selecionado.
        if (selecionados.has(idx)) selecionados.delete(idx); else selecionados.add(idx);
        verseEls.forEach((v, i) => v.classList.toggle('selected', selecionados.has(i)));

        // Registra este versículo como lido.
        // O repositório evita contar o mesmo versículo duas vezes.
        statsRepository.markVerseRead(
          bookIndex,
          chapterIndex,
          idx
        );

        // Ao tocar no texto, apenas seleciona o versículo.
        readingIndex = idx;
        userSelectedVerse = idx;

        // Em vez de abrir a explicação direto, mostra a barra de ações
        // (a mesma usada ao selecionar um trecho), com um botão pra abrir
        // a explicação completa quando o usuário realmente quiser.
        abrirBarra(p.getBoundingClientRect());
      });
      if (showTitles && chapterTitles[String(idx + 1)]) {
        const h = el('h3', { className: 'pericope-title' }, chapterTitles[String(idx + 1)]);
        h.style.cssText = 'margin:20px 0 6px;font-weight:700;color:var(--gold);font-size:' + Math.round(settings.fontSize * 0.95) + 'px;';
        readContent.appendChild(h);
      }
      readContent.appendChild(p);
      verseEls.push(p);
      const notaExplicacao = criarNotaDeExplicacao(bookIndex, chapterIndex, idx, settings);
      if (notaExplicacao) readContent.appendChild(notaExplicacao);

      // Exibe o estudo completo após o último versículo da passagem.
      if (showTitleStudies && titleStarts.length > 0) {
        const numeroVersiculo = idx + 1;
        const inicioAtual = titleStarts
          .filter((n) => n <= numeroVersiculo)
          .pop();

        if (inicioAtual !== undefined) {
          const proximoInicio = titleStarts.find((n) => n > inicioAtual);
          const fimPassagem = proximoInicio
            ? proximoInicio - 1
            : verses.length;

          if (numeroVersiculo === fimPassagem) {
            const chaveEstudo = `${bookIndex}-${chapterIndex}-${inicioAtual - 1}`;
            const estudo = TITLE_STUDIES[chaveEstudo];

            if (estudo) {
              const card = el('div', {
                className: 'title-study-card',
                'data-title-study-key': chaveEstudo,
              }, []);
              card.style.cssText =
                'margin:22px 0 28px;padding:16px;border-left:3px solid var(--gold);' +
                'background:rgba(201,169,110,.08);border-radius:0 10px 10px 0;';

              const titulo = el('h3', { className: 'title-study-heading' },
                estudo.identificacao || 'Estudo da passagem');
              titulo.style.cssText =
                'margin:0 0 14px;font-size:1.05em;color:var(--gold);';
              card.appendChild(titulo);

              const secoes = [
                ['Explicação', estudo.explicacao],
                ['Contexto bíblico', estudo.contexto],
                ['Aplicação', estudo.aplicacao],
                ['Conceitos importantes', estudo.conceitos],
              ];

              secoes.forEach(([rotulo, conteudo]) => {
                if (typeof conteudo !== 'string' || !conteudo.trim()) return;

                const secao = el('section', { className: 'title-study-section' }, []);
                const subtitulo = el('h4', {}, rotulo);

                subtitulo.style.cssText = 'margin:14px 0 6px;font-size:0.95em;';
                secao.appendChild(subtitulo);

                if (rotulo === 'Conceitos importantes') {
                  const lista = el('ul', {}, []);
                  lista.style.cssText =
                    'margin:4px 0 0;padding-left:22px;line-height:1.65;color:var(--text-primary);';

                  separarConceitos(conteudo).forEach((item) => {
                    const topico = el('li', {}, item);
                    topico.style.cssText = 'margin:0 0 7px;';
                    lista.appendChild(topico);
                  });

                  secao.appendChild(lista);
                } else {
                  const paragrafo = el('p', {}, conteudo);
                  paragrafo.style.cssText =
                    'margin:0;line-height:1.65;color:var(--text-primary);';
                  secao.appendChild(paragrafo);
                }

                card.appendChild(secao);
              });

              if (Array.isArray(estudo.referencias) && estudo.referencias.length) {
                const secao = el('section', { className: 'title-study-section' }, []);
                const subtitulo = el('h4', {}, 'Referências bíblicas relacionadas');
                subtitulo.style.cssText = 'margin:14px 0 6px;font-size:0.95em;';
                secao.appendChild(subtitulo);

                estudo.referencias.forEach((item) => {
                  if (!item || !item.ref) return;
                  const texto = item.ref +
                    (item.explicacao ? ' — ' + item.explicacao : '');
                  const paragrafo = el('p', {}, texto);
                  paragrafo.style.cssText =
                    'margin:6px 0;line-height:1.55;color:var(--text-secondary);';
                  secao.appendChild(paragrafo);
                });

                card.appendChild(secao);
              }

              readContent.appendChild(card);
            }
          }
        }
      }

      appendChapterExtras(idx + 1);
    });

    // Progresso salvo para ESTE capítulo específico: se existir um
    // versículo em andamento, o botão nasce oferecendo "Continuar" a
    // partir dali em vez de "Iniciar" do zero.
    const savedProgress = await progressRepository.getProgress();
    if (!isCurrent()) return;
    const hasResumableProgress =
      savedProgress.book === bookIndex && savedProgress.chapter === chapterIndex && savedProgress.verse > 0;

    progressRepository.saveProgress({
      book: bookIndex,
      chapter: chapterIndex,
      verse: hasResumableProgress ? savedProgress.verse : 0,
    });

    // Navegação entre capítulos
    const prevBtn = qs('#btnPrevChapter', container);
    const nextBtn = qs('#btnNextChapter', container);
    prevBtn.disabled = chapterIndex <= 0;
    nextBtn.disabled = chapterIndex >= book.chapterCount - 1;
    prevBtn.addEventListener('click', () => {
      if (chapterIndex > 0) navigateTo(`/biblia/${bookIndex}/${chapterIndex - 1}/versiculo/0`);
    });
    nextBtn.addEventListener('click', () => {
      if (chapterIndex < book.chapterCount - 1) navigateTo(`/biblia/${bookIndex}/${chapterIndex + 1}/versiculo/0`);
    });
    qs('#btnChapterList', container).addEventListener('click', () => navigateTo(`/biblia/${bookIndex}`));

    // Ajuste de fonte / espaçamento (persistido)
    function applySettings() {
      verseEls.forEach((v) => {
        v.style.fontSize = settings.fontSize + 'px';
        v.style.lineHeight = String(settings.lineHeight);
      });
      saveReaderSettings(settings);
    }
    qs('#btnExplainChapter', container).addEventListener('click', () => showChapterExplanation({ bookName: book.name, chapterNumber: chapterIndex + 1, bookIndex, chapterIndex }));

    // ---- Narrativa: iniciar / pausar / continuar / parar -----------------
    const playPauseBtn = qs('#btnPlayPause', container);
    const stopBtn = qs('#btnStop', container);

    let readingState = 'idle'; // 'idle' | 'starting' | 'playing' | 'paused'
    let mediaSessionOwner = null;
    let mediaSessionOwnerCanBeReacquired = true;
    let pendingTitleStudyText = '';
    let pendingTitleStudyKey = '';
    let activeTitleStudyHighlightRunId = null;
    let pendingFreshStart = null;
    let webSpeechRunId = 0;
    let webSpeechInterrupted = false;
    let interruptionNoticePending = false;
    let backgroundPlaybackSyncId = 0;
    let backgroundPlaybackDesired = false;
    let backgroundPlaybackSync = Promise.resolve();

    const hasRequestedVerse =
      Number.isInteger(requestedVerse) &&
      requestedVerse >= 0 &&
      requestedVerse < verses.length;

    let readingIndex = hasRequestedVerse
      ? requestedVerse
      : (hasResumableProgress ? savedProgress.verse : 0);

    if (!isSpeechSupported()) {
      playPauseBtn.disabled = true;
      playPauseBtn.title = 'Leitura por voz não é suportada neste navegador';
      toast.info('Este navegador não suporta leitura por voz.');
    }

    function updateControlsUI() {
      stopBtn.disabled = readingState === 'idle';
      playPauseBtn.classList.toggle('active-audio', readingState === 'playing');
      if (readingState === 'playing') {
        playPauseBtn.innerHTML = `${icons.pause}`;
        playPauseBtn.setAttribute("aria-label", "Pausar leitura");
        playPauseBtn.title = 'Pausar leitura';
      } else if (readingState === 'paused') {
        playPauseBtn.innerHTML = `${icons.listen}`;
        playPauseBtn.setAttribute("aria-label", "Continuar leitura");
        playPauseBtn.title = 'Continuar leitura';
      } else if (readingState === 'starting') {
        playPauseBtn.innerHTML = `${icons.listen}`;
        playPauseBtn.setAttribute("aria-label", "Iniciando leitura");
        playPauseBtn.title = 'Iniciando leitura';
      } else {
        const label = readingIndex > 0 ? 'Continuar' : 'Iniciar';
        playPauseBtn.innerHTML = `${icons.listen}`;
        playPauseBtn.setAttribute("aria-label", label + " leitura");
        playPauseBtn.title = readingIndex > 0 ? 'Continuar leitura' : 'Iniciar leitura';
      }
    }

    function clearHighlights() {
      verseEls.forEach((v) => v.classList.remove('reading'));
    }

    function clearTitleStudyHighlight(expectedRunId) {
      if (expectedRunId !== undefined && activeTitleStudyHighlightRunId !== expectedRunId) return;
      readContent.querySelectorAll('.title-study-card.audio-reading-current').forEach((card) => {
        card.classList.remove('audio-reading-current');
      });
      activeTitleStudyHighlightRunId = null;
    }

    function highlightTitleStudyCard(studyKey, runId) {
      if (runId !== webSpeechRunId || nativeNarrationActive || !studyKey) return;
      const card = readContent.querySelector(
        `.title-study-card[data-title-study-key="${studyKey}"]`
      );
      if (!card) return;
      clearTitleStudyHighlight();
      card.classList.add('audio-reading-current');
      activeTitleStudyHighlightRunId = runId;
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function confirmTitleStudySpeechStarted(studyKey, runId) {
      if (runId !== webSpeechRunId || nativeNarrationActive ||
          (readingState !== 'starting' && readingState !== 'playing')) return;
      confirmWebSpeechStarted(runId);
      highlightTitleStudyCard(studyKey, runId);
    }

    function highlightVerse(idx) {
      verseEls.forEach((v, i) => v.classList.toggle('reading', i === idx));
      if (verseEls[idx]) verseEls[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      setReaderMediaMetadata(idx, mediaSessionOwner);
    }

    function setReaderMediaMetadata(idx, owner) {
      setMediaSessionMetadata({
        title: `${book.name} ${chapterIndex + 1}:${idx + 1}`,
        artist: 'Narrativa em voz alta',
        album: 'Bíblia de Estudo LS',
      }, owner);
    }

    function ensureMediaSessionOwner() {
      if (mediaSessionOwner) return mediaSessionOwner;
      if (!mediaSessionOwnerCanBeReacquired) return null;
      mediaSessionOwner = setMediaSessionHandlers(mediaSessionHandlers);
      mediaSessionOwnerCanBeReacquired = false;
      // Android não usa a Media Session Web: os metadados da notificação
      // continuam exclusivamente sob controle do serviço nativo.
      if (isMediaSessionSupported()) {
        setReaderMediaMetadata(readingIndex, mediaSessionOwner);
        setMediaSessionPlaybackState(readingState, mediaSessionOwner);
      }
      return mediaSessionOwner;
    }

    function clearOwnedMediaSession() {
      const owner = mediaSessionOwner;
      mediaSessionOwner = null;
      const cleared = owner ? clearMediaSession(owner) : false;
      if (cleared) mediaSessionOwnerCanBeReacquired = true;
      return cleared;
    }

    // Se o leitor foi aberto diretamente por um versículo,
    // posiciona a tela nesse versículo imediatamente.
    if (hasRequestedVerse) {
      requestAnimationFrame(() => {
        highlightVerse(readingIndex);
      });
    }

    // Mantém a leitura tocando em segundo plano (app minimizado) e com a
    // tela apagada: impede o apagar automático por inatividade (Wake
    // Lock), toca um áudio silencioso que sinaliza ao navegador que há
    // mídia em reprodução, e liga os controles de mídia na tela de
    // bloqueio. Nenhuma dessas técnicas garante 100% em todo aparelho —
    // é o melhor possível para um app web (sem instalar nada nativo).
    function syncBackgroundPlayback(isPlaying) {
      backgroundPlaybackDesired = isPlaying;
      const syncId = ++backgroundPlaybackSyncId;
      const owner = mediaSessionOwner;
      backgroundPlaybackSync = backgroundPlaybackSync.catch(() => {}).then(async () => {
        if (syncId !== backgroundPlaybackSyncId) return;
        if (isPlaying) {
          await requestWakeLock();
          if (syncId !== backgroundPlaybackSyncId) return;
          if (owner !== mediaSessionOwner) {
            await releaseWakeLock();
            return;
          }
          await startKeepAlive();
          if (syncId !== backgroundPlaybackSyncId) {
            if (!backgroundPlaybackDesired) {
              stopKeepAlive();
              await releaseWakeLock();
            }
            return;
          }
          if (owner !== mediaSessionOwner) {
            stopKeepAlive();
            await releaseWakeLock();
            return;
          }
        } else {
          await releaseWakeLock();
          if (syncId !== backgroundPlaybackSyncId) return;
          stopKeepAlive();
        }
        if (syncId !== backgroundPlaybackSyncId || owner !== mediaSessionOwner) return;
        setMediaSessionPlaybackState(isPlaying ? 'playing' : 'paused', owner);
      });
      return backgroundPlaybackSync;
    }

    function persistVerseProgress() {
      progressRepository.saveProgress({ book: bookIndex, chapter: chapterIndex, verse: readingIndex });
    }

    function confirmWebSpeechStarted(runId) {
      if (runId !== webSpeechRunId || nativeNarrationActive || readingState !== 'starting') return;
      readingState = 'playing';
      updateControlsUI();
      syncBackgroundPlayback(true);
    }

    function handleWebSpeechInterruption(runId) {
      if (runId !== webSpeechRunId || nativeNarrationActive ||
          (readingState !== 'playing' && readingState !== 'starting')) return;

      clearTitleStudyHighlight(runId);
      webSpeechInterrupted = true;
      readingState = 'paused';
      updateControlsUI();
      syncBackgroundPlayback(false);
      persistVerseProgress();

      if (document.visibilityState === 'visible') {
        toast.info('A narração foi interrompida pelo navegador. Toque em Continuar para retomar.');
      } else {
        interruptionNoticePending = true;
      }
    }

    function handleWebSpeechError(runId) {
      if (runId !== webSpeechRunId || nativeNarrationActive ||
          (readingState !== 'playing' && readingState !== 'starting')) return;
      clearTitleStudyHighlight(runId);
      readingState = 'paused';
      updateControlsUI();
      syncBackgroundPlayback(false);
      persistVerseProgress();
      toast.error('A leitura em voz alta falhou. O versículo atual foi preservado; toque em Continuar para tentar novamente.');
    }

    function handleSpeechVisibilityChange() {
      if (document.visibilityState !== 'visible' || !interruptionNoticePending || !webSpeechInterrupted) return;
      interruptionNoticePending = false;
      toast.info('A narração foi interrompida. Toque em Continuar para retomar do versículo atual.');
    }

    document.addEventListener('visibilitychange', handleSpeechVisibilityChange);

        // ============================================================
    // NARRAÇÃO NATIVA (APK): o serviço Android lê vários capítulos
    // seguidos sozinho, sem depender do JavaScript da tela.
    // ============================================================
    let nativeNarrationActive = false;
    let nativeSpokenVerse = -1;
    let userSelectedVerse = null;
    let nativeMap = []; // por item da lista nativa: { chapter, verse } (verse -1 = anúncio)
    const NATIVE_MAX_CHARS = 60000;
    const NATIVE_MAX_EXTRA_CHAPTERS = 10;

    function getNativeNarrator() {
      try {
        const cap = window.Capacitor;
        if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
          return (cap.Plugins && cap.Plugins.MediaNotification) || null;
        }
      } catch (e) { /* segue no modo web */ }
      return null;
    }

    function nativeCall(method) {
      try {
        const p = getNativeNarrator();
        if (p && p[method]) p[method]();
      } catch (e) { console.warn('Narração nativa:', method, e); }
    }

    function nativeStop() {
      window.__sleepTimer = null;
      if (window.__nativeNarr) window.__nativeNarr.active = false;
      if (!nativeNarrationActive) return;
      nativeNarrationActive = false;
      nativeCall('stop');
    }

    function nativeStartFailed(err) {
      console.error('Falha na narração nativa:', err);
      nativeNarrationActive = false;
      if (window.__nativeNarr) window.__nativeNarr.active = false;
      toast.error('Não foi possível iniciar a narração.');
      stopReading();
    }

    async function getBookTitles() {
      window.__titlesCache = window.__titlesCache || {};
      if (!window.__titlesCache[bookIndex]) {
        try {
          const r = await fetch('data/titles/' + bookIndex + '.json');
          window.__titlesCache[bookIndex] = r.ok ? await r.json() : {};
        } catch (e) {
          window.__titlesCache[bookIndex] = {};
        }
      }
      return window.__titlesCache[bookIndex];
    }

    async function buildNativeItems(fromVerse, skipIntro) {
      const items = skipIntro ? [] : ['Vamos iniciar a leitura de ' + book.name + ', capítulo ' + (chapterIndex + 1) + '.'];
      const map = skipIntro ? [] : [{ chapter: chapterIndex, verse: -1 }];
      let chars = skipIntro ? 0 : items[0].length;
      const titles = await getBookTitles();
      const settings = getVoiceSettings();
      const lerTitulos = settings.readTitles !== false;
      const lerEstudos = settings.readTitleStudies === true;
      const tCur = titles[String(chapterIndex + 1)] || {};
      for (let i = fromVerse; i < verses.length; i++) {
        if (lerTitulos && tCur[String(i + 1)]) {
          items.push(tCur[String(i + 1)]);
          map.push({ chapter: chapterIndex, verse: -1 });
          chars += tCur[String(i + 1)].length;
        }
        const expl = explicacaoParaFala(bookIndex, chapterIndex, i);
        items.push('Versículo ' + (i + 1) + '. ' + verses[i] + expl);
        map.push({ chapter: chapterIndex, verse: i });
        chars += verses[i].length + 14 + expl.length;

        if (lerEstudos) {
          const estudo = estudoCompletoParaFala(
            bookIndex, chapterIndex, i, verses.length, tCur
          );
          if (estudo) {
            items.push(estudo);
            map.push({ chapter: chapterIndex, verse: -1 });
            chars += estudo.length;
          }
        }
      }
      const lastChapter = book.chapterCount - 1;
      let ch = chapterIndex + 1;
      while (ch <= lastChapter && ch - chapterIndex <= NATIVE_MAX_EXTRA_CHAPTERS && chars < NATIVE_MAX_CHARS) {
        let vs;
        try { vs = await getChapter(bookIndex, ch); } catch (e) { break; }
        items.push('Você concluiu ' + book.name + ' capítulo ' + ch + '. Agora vamos continuar com ' + book.name + ' capítulo ' + (ch + 1) + '.');
        map.push({ chapter: ch, verse: -1 });
        const tNext = titles[String(ch + 1)] || {};
        for (let i = 0; i < vs.length; i++) {
          if (lerTitulos && tNext[String(i + 1)]) {
            items.push(tNext[String(i + 1)]);
            map.push({ chapter: ch, verse: -1 });
            chars += tNext[String(i + 1)].length;
          }
          const expl = explicacaoParaFala(bookIndex, ch, i);
          items.push('Versículo ' + (i + 1) + '. ' + vs[i] + expl);
          map.push({ chapter: ch, verse: i });
          chars += vs[i].length + 14 + expl.length;

          if (lerEstudos) {
            const estudo = estudoCompletoParaFala(
              bookIndex, ch, i, vs.length, tNext
            );
            if (estudo) {
              items.push(estudo);
              map.push({ chapter: ch, verse: -1 });
              chars += estudo.length;
            }
          }
        }
        ch++;
      }
      return { items: items, map: map };
    }

    function startNativeNarration(fromVerse, skipIntro) {
      const p = getNativeNarrator();
      if (!p || !p.startChapterNarration) return false;
      pendingTitleStudyText = '';
      webSpeechRunId++;
      readingState = 'starting';
      readingIndex = fromVerse;
      nativeNarrationActive = true;
      window.__nativeNarr = { active: true, bookIndex: bookIndex, map: [], finishedPending: false, paused: false, follow: null };
      userSelectedVerse = null;
      updateControlsUI();
      const settings = getVoiceSettings() || {};
      buildNativeItems(fromVerse, skipIntro).then((built) => {
        if (!nativeNarrationActive) return; // parou antes de ficar pronto
        nativeMap = built.map;
        window.__nativeNarr.map = built.map;
        return p.startChapterNarration({
          title: book.name + ' ' + (chapterIndex + 1),
          artist: 'Bíblia de Estudo LS',
          verses: built.items,
          startIndex: 0,
          rate: Number(settings.rate) || 0.85,
          voiceName: settings.voiceURI || VOZ_MASCULINA_PADRAO,
        });
      }).catch(nativeStartFailed);
      return true;
    }

    // A tela acompanha o capítulo que o serviço está lendo.
    function nativeFollowChapter(ch, verse) {
      if (window.__nativeNarr) window.__nativeNarr.follow = ch;
      progressRepository.saveProgress({ book: bookIndex, chapter: ch, verse: Math.max(0, verse) });
      clearTimeout(window.__nativeNavTimer);
      window.__nativeNavTimer = setTimeout(() => {
        navigateTo('/biblia/' + bookIndex + '/' + ch + '/versiculo/' + Math.max(0, verse));
      }, 200);
    }

    function nativePlaybackStateChanged(e) {
      if (!nativeNarrationActive) return;
      const playing = !!(e.detail && e.detail.playing);
      const nextState = playing ? "playing" : "paused";
      if (readingState === nextState) return;
      readingState = nextState;
      if (window.__nativeNarr) window.__nativeNarr.paused = !playing;
      updateControlsUI();
    }

    function nativeVerseChanged(e) {
      if (!nativeNarrationActive) return;
      const n = Number(e.detail && e.detail.verseIndex);
      const m = nativeMap[n];
      if (!m) return;
      const prev = nativeMap[n - 1];
      if (prev && prev.verse >= 0) {
        statsRepository.markAudioVerse(bookIndex, prev.chapter, prev.verse);
      }
      if (m.chapter !== chapterIndex) {
        try { planProgressRepository.markChapterRead(bookIndex, chapterIndex); } catch (e) { /* plano é opcional */ }
        nativeFollowChapter(m.chapter, m.verse);
        return;
      }
      if (m.verse < 0) return; // anúncio
      readingIndex = m.verse;
      nativeSpokenVerse = m.verse;
      persistVerseProgress();
      highlightVerse(m.verse);
    }

    function nativeChapterComplete() {
      if (!nativeNarrationActive) return;
      const last = nativeMap[nativeMap.length - 1];
      if (last && last.verse >= 0) {
        statsRepository.markAudioVerse(bookIndex, last.chapter, last.verse);
      }
      if (last && last.chapter !== chapterIndex) {
        if (window.__nativeNarr) window.__nativeNarr.finishedPending = true;
        nativeFollowChapter(last.chapter, last.verse);
        return;
      }
      nativeNarrationActive = false;
      if (window.__nativeNarr) window.__nativeNarr.active = false;
      onChapterFinished();
    }

    // Se uma narração nativa já está em andamento neste livro, esta tela
    // (recém-aberta) continua acompanhando em vez de começar outra.
    (function adoptNativeNarration() {
      const s = window.__nativeNarr;
      if (!s || !s.active || s.bookIndex !== bookIndex) return;
      if (!s.map.some((m) => m.chapter === chapterIndex)) return;
      const seguindo = s.follow === chapterIndex;
      if (!seguindo && (hasRequestedVerse || s.paused)) return;
      s.follow = null;
      nativeNarrationActive = true;
      nativeMap = s.map;
      readingState = s.paused ? 'paused' : 'playing';
      updateControlsUI();
      if (s.finishedPending) {
        s.finishedPending = false;
        setTimeout(nativeChapterComplete, 0);
      }
    })();

    function falarEstudoPendente() {
      if (!pendingTitleStudyText || (readingState !== 'playing' && readingState !== 'starting')) return;

      const runId = ++webSpeechRunId;
      const studyKey = pendingTitleStudyKey;

      speak(pendingTitleStudyText, {
        onStart: () => confirmTitleStudySpeechStarted(studyKey, runId),
        onEnd: () => {
          if (runId !== webSpeechRunId || readingState !== 'playing') return;
          clearTitleStudyHighlight(runId);
          pendingTitleStudyText = '';
          pendingTitleStudyKey = '';
          readingIndex++;
          persistVerseProgress();
          setTimeout(readLoop, VERSE_PAUSE_MS);
        },
        onError: () => handleWebSpeechError(runId),
        onInterruption: () => handleWebSpeechInterruption(runId),
      });
    }

    function readLoop() {
      if (nativeNarrationActive) return;
      if (readingState !== 'playing' && readingState !== 'starting') return;

      // Se houve pausa durante o estudo, retoma o estudo antes de avançar.
      if (pendingTitleStudyText) {
        falarEstudoPendente();
        return;
      }

      if (readingIndex >= verses.length) {
        onChapterFinished();
        return;
      }

      highlightVerse(readingIndex);
      let text = `Versículo ${readingIndex + 1}. ${verses[readingIndex]}` + explicacaoParaFala(bookIndex, chapterIndex, readingIndex);
      const tituloLido = (getVoiceSettings().readTitles !== false) ? chapterTitles[String(readingIndex + 1)] : null;
      if (tituloLido) text = tituloLido + '. ' + text;

      const runId = ++webSpeechRunId;
      speak(text, {
        onStart: () => confirmWebSpeechStarted(runId),
        onEnd: () => {
          if (runId !== webSpeechRunId || readingState !== 'playing') return; // foi pausado/parado durante a fala

          // Conta o versículo uma única vez, após terminar sua narração.
          statsRepository.markAudioVerse(
            bookIndex,
            chapterIndex,
            readingIndex
          );

          pendingTitleStudyText = estudoCompletoParaFala(
            bookIndex,
            chapterIndex,
            readingIndex,
            verses.length,
            chapterTitles
          );

          if (pendingTitleStudyText) {
            const titleStart = titleStarts.filter((n) => n <= readingIndex + 1).pop();
            pendingTitleStudyKey = titleStart
              ? `${bookIndex}-${chapterIndex}-${titleStart - 1}`
              : '';
            falarEstudoPendente();
            return;
          }

          clearTitleStudyHighlight(runId);
          pendingTitleStudyKey = '';
          readingIndex++;
          persistVerseProgress();
          setTimeout(readLoop, VERSE_PAUSE_MS);
        },
        onError: () => handleWebSpeechError(runId),
        onInterruption: () => handleWebSpeechInterruption(runId),
      });
    }

    function onChapterFinished() {
      clearTitleStudyHighlight();
      pendingTitleStudyText = '';
      pendingTitleStudyKey = '';
      try { planProgressRepository.markChapterRead(bookIndex, chapterIndex); } catch (e) { /* plano é opcional */ }
      readingState = 'idle';
      readingIndex = 0;
      clearHighlights();
      updateControlsUI();
      syncBackgroundPlayback(false);
      progressRepository.saveProgress({ book: bookIndex, chapter: chapterIndex, verse: 0 });

      const hasNextChapter = chapterIndex < book.chapterCount - 1;
      if (hasNextChapter) {
        const nextChapterHuman = chapterIndex + 2; // próximo capítulo, 1-based
        toast.info(`Avançando para ${book.name} capítulo ${nextChapterHuman}...`);
        const announcement = `Você concluiu ${book.name} capítulo ${chapterIndex + 1}. Agora vamos continuar com ${book.name} capítulo ${nextChapterHuman}.`;
        requestAutoStart(0);
        const goToNext = () => navigateTo(`/biblia/${bookIndex}/${chapterIndex + 1}/versiculo/0`);
        speak(announcement, { onEnd: goToNext, onError: goToNext });
        return;
      }

      (async () => {
        let books;

        try {
          books = await getAllBooks();
        } catch (err) {
          console.error('Erro ao carregar a lista de livros:', err);
          toast.error('Não foi possível localizar o próximo livro.');
          clearOwnedMediaSession();
          return;
        }

        const nextBook = books[bookIndex + 1];

        if (!nextBook) {
          toast.success('Você concluiu o último livro da Bíblia.');
          speak('Você concluiu o último livro da Bíblia.', {});
          clearOwnedMediaSession();
          return;
        }

        toast.info(`Avançando para ${nextBook.name} capítulo 1...`);

        const announcement =
          `Você concluiu ${book.name}. Agora vamos continuar com ${nextBook.name}, capítulo 1.`;

        requestAutoStart(0);

        const goToNextBook = () =>
          navigateTo(`/biblia/${nextBook.index}/0/versiculo/0`);

        speak(announcement, {
          onEnd: goToNextBook,
          onError: goToNextBook,
        });
      })();
    }

    /** Início "novo" (não retomando uma pausa da mesma sessão): sempre
     * anuncia o livro e capítulo antes de começar a ler os versículos,
     * conforme pedido — vale tanto para o primeiro play quanto para
     * retomar uma leitura salva de uma sessão anterior. */
    function startFresh(fromVerse) {
      if (pendingFreshStart) return pendingFreshStart;
      ensureMediaSessionOwner();
      const startRequestId = ++webSpeechRunId;
      pendingFreshStart = (async () => {
        const activeAudio = audioPlaybackController.getState();
        if (activeAudio.queueType === 'title-study' && activeAudio.status !== 'idle') {
          await audioPlaybackController.stop();
        }
        if (startRequestId !== webSpeechRunId || !isCurrent()) return;

        pendingTitleStudyText = '';
        pendingTitleStudyKey = '';
        if (startNativeNarration(fromVerse)) return;
        webSpeechInterrupted = false;
        interruptionNoticePending = false;
        readingState = 'starting';
        readingIndex = fromVerse;
        updateControlsUI();
        const runId = ++webSpeechRunId;
        const announcement = `Vamos iniciar a leitura de ${book.name}, capítulo ${chapterIndex + 1}.`;
        speak(announcement, {
          onStart: () => confirmWebSpeechStarted(runId),
          onEnd: () => {
            if (runId !== webSpeechRunId || readingState !== 'playing') return;
            setTimeout(readLoop, 250);
          },
          onError: () => handleWebSpeechError(runId),
          onInterruption: () => handleWebSpeechInterruption(runId),
        });
      })().finally(() => {
        pendingFreshStart = null;
      });
      return pendingFreshStart;
    }

    function pauseReading() {
      if (nativeNarrationActive &&
          (readingState === 'playing' || readingState === 'starting')) {
        nativeCall('pauseNarration');
        if (window.__nativeNarr) window.__nativeNarr.paused = true;
      }
      if (readingState !== 'playing' && readingState !== 'starting') return;
      webSpeechRunId++;
      webSpeechInterrupted = false;
      interruptionNoticePending = false;
      stopSpeech('pause');
      readingState = 'paused';
      updateControlsUI();
      syncBackgroundPlayback(false);
      persistVerseProgress();
      toast.info('Leitura pausada');
    }

    /** Continuar dentro da MESMA sessão (após pausa) — não reanuncia o
     * capítulo, retoma direto no versículo em que parou. */
    function continueReading() {
      if (nativeNarrationActive && readingState === 'paused') {
        const alvo = userSelectedVerse;
        userSelectedVerse = null;
        if (alvo !== null && alvo !== nativeSpokenVerse && alvo >= 0 && alvo < verses.length) {
          startNativeNarration(alvo, true); // começa no versículo escolhido, sem repetir o anúncio
          return;
        }
        readingState = 'playing';
        if (window.__nativeNarr) window.__nativeNarr.paused = false;
        updateControlsUI();
        nativeCall('resumeNarration');
        return;
      }
      if (readingState !== 'paused') return;
      webSpeechInterrupted = false;
      interruptionNoticePending = false;
      readingState = 'starting';
      updateControlsUI();
      readLoop();
    }

    function stopReading() {
      webSpeechRunId++;
      clearTitleStudyHighlight();
      webSpeechInterrupted = false;
      interruptionNoticePending = false;
      pendingTitleStudyText = '';
      pendingTitleStudyKey = '';
      nativeStop();
      stopSpeech('stop');
      readingState = 'idle';
      readingIndex = 0;
      clearHighlights();
      updateControlsUI();
      syncBackgroundPlayback(false);
      clearOwnedMediaSession();
      // A tela permanece montada após Stop. Readquire uma identidade para
      // que o Play da Media Session e as próximas atualizações sejam válidos.
      ensureMediaSessionOwner();
      progressRepository.saveProgress({ book: bookIndex, chapter: chapterIndex, verse: 0 });
    }

    // Controle de versículo pela notificação do Android
    function changeNotificationVerse(delta) {
      if (nativeNarrationActive) return; // o serviço nativo controla os versículos
      if (!verses.length) return;

      // Interrompe imediatamente a fala do versículo ou estudo atual.
      pendingTitleStudyText = '';
      pendingTitleStudyKey = '';
      clearTitleStudyHighlight();
      webSpeechRunId++;
      stopSpeech('replace');

      // Calcula o novo versículo sem sair dos limites do capítulo.
      readingIndex = Math.max(
        0,
        Math.min(verses.length - 1, readingIndex + delta)
      );

      persistVerseProgress();
      highlightVerse(readingIndex);

      // Se estava lendo, começa imediatamente o novo versículo.
      if (readingState === 'playing') {
        readLoop();
      } else {
        updateControlsUI();
      }
    }

    // Controle de capítulo pela notificação do Android.
    function changeNotificationChapter(delta) {
      if (!book || !Number.isInteger(book.chapterCount)) return;

      const targetChapter = chapterIndex + delta;

      if (targetChapter < 0 || targetChapter >= book.chapterCount) return;

      const wasPlaying = readingState === 'playing';

      pendingTitleStudyText = '';
      pendingTitleStudyKey = '';
      clearTitleStudyHighlight();
      webSpeechRunId++;
      stopSpeech('replace');
      readingIndex = 0;

      if (wasPlaying) {
        requestAutoStart(0);
      }

      progressRepository.saveProgress({
        book: bookIndex,
        chapter: targetChapter,
        verse: 0
      });

      navigateTo(`/biblia/${bookIndex}/${targetChapter}/versiculo/0`);
    }


    const nativeMediaPrev = () => changeNotificationVerse(-1);
    const nativeMediaNext = () => changeNotificationVerse(1);

    window.addEventListener('media-notification-prev', nativeMediaPrev);
    window.addEventListener('media-notification-next', nativeMediaNext);

    playPauseBtn.addEventListener('click', () => {
      if (readingState === 'idle') {
        startFresh(readingIndex); // readingIndex já é 0 ou o versículo salvo
      } else if (readingState === 'playing') {
        pauseReading();
      } else {
        continueReading();
      }
    });
    // Permite abrir diretamente um versículo vindo da tela Favoritos
    function openVerseFromFavorite(event) {
      const verseIndex = Number(event.detail?.verseIndex);

      if (!Number.isInteger(verseIndex)) return;
      if (verseIndex < 0 || verseIndex >= verseEls.length) return;

      pendingTitleStudyText = '';
      readingIndex = verseIndex;
      userSelectedVerse = verseIndex;

      verseEls.forEach((verse, index) => {
        verse.classList.toggle('selected', index === verseIndex);
        verse.classList.remove('reading');
      });

      if (verseEls[verseIndex]) {
        verseEls[verseIndex].scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }

    window.addEventListener('open-verse', openVerseFromFavorite);

    // Controle de velocidade da narração
    const speedBtn = qs('#btnSpeed', container);
    const speedLabel = qs('#btnSpeedLabel', container);

    const speedOptions = [0.5, 0.75, 0.85, 1.0, 1.15, 1.25, 1.5];

    let speedMenu = null;

    function updateSpeedLabel() {
      const rate = Number(getVoiceSettings().rate) || 0.85;
      speedLabel.textContent = '';
      speedBtn.title = `Velocidade: ${rate}x`;
      speedBtn.setAttribute('aria-label', `Velocidade da narração: ${rate}x`);
    }

    function closeSpeedMenu() {
      if (speedMenu) {
        speedMenu.remove();
        speedMenu = null;
      }
    }

    function openSpeedMenu() {
      closeSpeedMenu();

      speedMenu = document.createElement('div');
      speedMenu.className = 'speed-selection-menu';

      const current = Number(getVoiceSettings().rate) || 0.85;

      speedOptions.forEach((rate) => {
        const option = document.createElement('button');

        option.type = 'button';
        option.className = 'speed-option';
        option.textContent = `${rate}x`;

        if (Math.abs(rate - current) < 0.01) {
          option.classList.add('selected');
        }

        option.addEventListener('click', (event) => {
          event.stopPropagation();

          setVoiceSettings({ rate });
          updateSpeedLabel();
          closeSpeedMenu();

          // Aplica imediatamente se estiver lendo
          if (readingState !== 'idle') {
            stopSpeech('replace');
            startFresh(readingIndex);
          }
        });

        speedMenu.appendChild(option);
      });

      speedBtn.parentElement.appendChild(speedMenu);
    }

    speedBtn.addEventListener('click', (event) => {
      event.stopPropagation();

      if (speedMenu) {
        closeSpeedMenu();
      } else {
        openSpeedMenu();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        speedMenu &&
        !speedMenu.contains(event.target) &&
        event.target !== speedBtn
      ) {
        closeSpeedMenu();
      }
    });

    updateSpeedLabel();

  updateSpeedLabel();

  // Temporizador para dormir: quem conta o tempo é o serviço nativo.
    const sleepBtn = qs('#btnSleep', container);
    let sleepMenu = null;
    const sleepOptions = [5, 15, 30, 45, 60];

    function sleepNativeCall(minutes) {
      try {
        const p = getNativeNarrator();
        if (p && p.setSleepTimer) {
          return Promise.resolve(p.setSleepTimer({ minutes: minutes }));
        }
      } catch (e) { console.warn('Temporizador:', e); }
      return Promise.reject(new Error('indisponível'));
    }

    function sleepRemaining() {
      const t = window.__sleepTimer;
      if (!t) return 0;
      const left = Math.ceil((t.endsAt - Date.now()) / 60000);
      if (left <= 0) { window.__sleepTimer = null; return 0; }
      return left;
    }

    function updateSleepBtn() {
      if (!sleepBtn) return;
      const left = sleepRemaining();
      sleepBtn.classList.toggle('active-audio', left > 0);
      sleepBtn.title = left > 0 ? 'Temporizador: faltam cerca de ' + left + ' min' : 'Temporizador para dormir';
    }

    function closeSleepMenu() {
      if (sleepMenu) { sleepMenu.remove(); sleepMenu = null; }
    }

    function applySleepTimer(minutes) {
      if (minutes > 0 && !nativeNarrationActive) {
        toast.info('Inicie a leitura para usar o temporizador.');
        return;
      }
      sleepNativeCall(minutes).then(() => {
        window.__sleepTimer = minutes > 0 ? { minutes: minutes, endsAt: Date.now() + minutes * 60000 } : null;
        updateSleepBtn();
        toast.info(minutes > 0 ? 'A leitura vai parar em ' + minutes + ' minutos' : 'Temporizador desativado');
      }).catch((err) => {
        console.warn('Temporizador:', err);
        toast.error('Não foi possível ativar o temporizador.');
      });
    }

    function openSleepMenu() {
      closeSleepMenu();
      if (typeof closeSpeedMenu === 'function') closeSpeedMenu();
      sleepMenu = document.createElement('div');
      sleepMenu.className = 'speed-selection-menu';
      const ativo = sleepRemaining() > 0 ? window.__sleepTimer.minutes : 0;
      sleepOptions.forEach((m) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'speed-option';
        option.textContent = m + ' min';
        if (m === ativo) option.classList.add('selected');
        option.addEventListener('click', (event) => {
          event.stopPropagation();
          applySleepTimer(m);
          closeSleepMenu();
        });
        sleepMenu.appendChild(option);
      });
      if (ativo > 0) {
        const off = document.createElement('button');
        off.type = 'button';
        off.className = 'speed-option';
        off.textContent = 'Desativar';
        off.addEventListener('click', (event) => {
          event.stopPropagation();
          applySleepTimer(0);
          closeSleepMenu();
        });
        sleepMenu.appendChild(off);
      }
      sleepBtn.parentElement.appendChild(sleepMenu);
    }

    if (sleepBtn) {
      sleepBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (sleepMenu) closeSleepMenu(); else openSleepMenu();
      });
      document.addEventListener('click', (event) => {
        if (sleepMenu && !sleepMenu.contains(event.target) && event.target !== sleepBtn) closeSleepMenu();
      });
      updateSleepBtn();
    }

    stopBtn.addEventListener('click', () => {
      stopReading();
      toast.info('Leitura parada');
    });

    // ============================================================
    // CONTROLES DA NOTIFICAÇÃO NATIVA DO ANDROID
    // ============================================================
    const nativeMediaPlay = () => {
      if (readingState === 'idle') {
        startFresh(readingIndex);
      } else if (readingState === 'paused') {
        continueReading();
      }
    };

    const nativeMediaPrevChapter = () => {
      changeNotificationChapter(-1);
    };

    const nativeMediaNextChapter = () => {
      changeNotificationChapter(1);
    };

    window.addEventListener('media-notification-prev-chapter', nativeMediaPrevChapter);
    window.addEventListener('media-notification-next-chapter', nativeMediaNextChapter);

    const nativeMediaPause = () => {
      if (readingState === 'playing') {
        pauseReading();
      }
    };

    const nativeMediaStop = () => {
      if (readingState !== 'idle') {
        stopReading();
      }
    };

    window.addEventListener('media-notification-play', nativeMediaPlay);
    window.addEventListener('media-notification-pause', nativeMediaPause);
    window.addEventListener('media-notification-stop', nativeMediaStop);
    window.addEventListener('media-notification-verse-changed', nativeVerseChanged);
    window.addEventListener('media-notification-playback-state', nativePlaybackStateChanged);
    if (!window.__rateListener) {
      window.__rateListener = true;
      window.addEventListener('media-notification-rate-changed', (e) => {
        const r = Number(e.detail && e.detail.verseIndex) / 100;
        if (r >= 0.5 && r <= 2) setVoiceSettings({ rate: r });
      });
    }
    window.addEventListener('media-notification-chapter-complete', nativeChapterComplete);

    // Controles de mídia na tela de bloqueio / central de notificações.
    const mediaSessionHandlers = {
      onPlay: () => {
        if (readingState === 'idle') startFresh(readingIndex);
        else if (readingState === 'paused') continueReading();
      },
      onPause: pauseReading,
      onStop: stopReading,
      onNext: () => {
        if (chapterIndex < book.chapterCount - 1) navigateTo(`/biblia/${bookIndex}/${chapterIndex + 1}`);
      },
      onPrev: () => {
        if (chapterIndex > 0) navigateTo(`/biblia/${bookIndex}/${chapterIndex - 1}`);
      },
    };
    ensureMediaSessionOwner();

    // O navegador libera o wake lock sozinho quando a aba fica oculta;
    // readquire ao voltar, se a narrativa ainda estiver tocando.
    const detachWakeLockReacquire = setupWakeLockReacquire(() => readingState === 'playing');

    updateControlsUI();

    // Avanço automático (chegou aqui vindo do fim do capítulo anterior) ou
    // "Continuar leitura" disparado a partir da Home.
    if (pendingAutoStart) {
      const fromVerse = pendingAutoStart.verse;
      pendingAutoStart = null;
      if (isSpeechSupported()) startFresh(fromVerse);
    }

    // Seleção de texto: compartilhar / explicar / narrar o trecho selecionado
    async function handleShareSelection(text, context) {
      const ref = refDaSelecao(context);
      const corpo = context && context.verseIndex !== undefined ? text + ' — ' + ref : text;
      const resultado = await shareText({ title: ref, text: corpo });
      if (resultado === 'copied') toast.success('Trecho copiado!');
      if (resultado === 'error') toast.error('Não foi possível copiar');
      if (resultado === 'unsupported') toast.info('Compartilhamento não suportado neste navegador');
    }

    function escaparHtmlSelecao(texto) {
      return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function formatarRespostaSelecao(texto) {
      return String(texto || '')
        .split(/\r?\n/)
        .filter((linha) => linha.trim().length > 0)
        .map((linha) => {
          const escapada = escaparHtmlSelecao(linha.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
          return `<p>${escapada}</p>`;
        })
        .join('');
    }

    async function showQuickAiExplanation(text) {
      const overlay = document.createElement('div');
      overlay.className = 'verse-explain-overlay';
      overlay.innerHTML = `
        <div class="verse-explain-panel" role="dialog" aria-modal="true" aria-label="Explicação">
          <div class="verse-explain-handle"></div>
          <button class="verse-explain-close" aria-label="Fechar">${icons.close}</button>
          <div class="verse-explain-ref"><span class="ministry-ai-icon">${icons.angel}</span> Explicação</div>
          <blockquote class="verse-explain-text">"${text}"</blockquote>
          <div id="quickAiResult"><p>Consultando o Assistente Bíblico...</p></div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
      overlay.querySelector('.verse-explain-close').addEventListener('click', () => overlay.remove());

      const resultEl = overlay.querySelector('#quickAiResult');

      try {
        const { data, error } = await supabase.functions.invoke('assistente-biblico', {
          body: {
            mensagem: `Explique este trecho da Bíblia: "${text}"`,
            tipo: 'trecho',
            chave: text.trim().toLowerCase().slice(0, 200),
          },
        });

        if (error || !data?.sucesso || !data?.mensagem) {
          throw new Error(data?.erro || error?.message || 'Sem resposta.');
        }

        resultEl.innerHTML = formatarRespostaSelecao(data.mensagem);
      } catch (_e) {
        resultEl.innerHTML = '<p>Não foi possível obter a explicação agora. Tente novamente.</p>';
      }
    }

    function handleExplainSelection(text) {
      showQuickAiExplanation(text);
    }
    function handleFullExplainSelection(text, context) {
      if (context && typeof context.openFullExplanation === 'function') {
        context.openFullExplanation();
      } else {
        toast.info('Toque em um único versículo para ver a explicação completa.');
      }
    }
    async function handlePrintSelection(text, context) {
      const referencia = refDaSelecao(context);

      const capacitor = typeof window !== 'undefined' ? window.Capacitor : null;
      const isNative = !!(capacitor && typeof capacitor.isNativePlatform === 'function' && capacitor.isNativePlatform());

      const wrapper = document.createElement('div');
      wrapper.className = isNative ? '' : 'print-only-selection';
      if (isNative) {
        wrapper.style.position = 'fixed';
        wrapper.style.left = '-9999px';
        wrapper.style.top = '0';
        wrapper.style.width = '360px';
        wrapper.style.padding = '24px';
        wrapper.style.background = '#0f1729';
      }
      wrapper.innerHTML = `
        <div class="ministry-header-card">
          <div class="ministry-theme-label">📖 ${referencia}</div>
        </div>
        <div class="verse-card" style="margin-top:16px;">
          <div class="verse-text">"${text}"</div>
        </div>
      `;
      document.body.appendChild(wrapper);

      if (isNative) {
        const resultado = await shareElementAsImage(wrapper, `${referencia}.png`, referencia);
        wrapper.remove();
        if (resultado === 'shared') toast.success('Pronto! Escolha imprimir, salvar ou enviar.');
        if (resultado === 'error') toast.error('Não foi possível gerar a imagem para impressão.');
        return;
      }

      document.body.classList.add('printing-selection');
      const limpar = () => {
        document.body.classList.remove('printing-selection');
        wrapper.remove();
        window.removeEventListener('afterprint', limpar);
      };
      window.addEventListener('afterprint', limpar);
      window.print();
      setTimeout(limpar, 3000);
    }

    async function handleImageSelection(text, context) {
      const referenciaImg = refDaSelecao(context);
      try {
        await abrirImagemDoVersiculo({ texto: text, referencia: referenciaImg });
      } catch (err) {
        console.error('Imagem do versículo:', err);
        return handleImageSelectionLegacy(text, context);
      }
    }

    async function handleImageSelectionLegacy(text, context) {
      const referencia = refDaSelecao(context);

      const wrapper = document.createElement('div');
      wrapper.style.position = 'fixed';
      wrapper.style.left = '-9999px';
      wrapper.style.top = '0';
      wrapper.style.width = '360px';
      wrapper.style.padding = '24px';
      wrapper.style.background = '#0f1729';
      wrapper.innerHTML = `
        <div class="ministry-theme-label" style="margin-bottom:10px;">📖 ${referencia}</div>
        <div class="verse-text">"${text}"</div>
      `;
      document.body.appendChild(wrapper);

      const resultado = await shareElementAsImage(wrapper, `${referencia}.png`, referencia);
      wrapper.remove();

      if (resultado === 'unavailable') toast.error('Recurso de imagem ainda carregando, tente novamente em instantes.');
      if (resultado === 'error') toast.error('Não foi possível gerar a imagem agora.');
      if (resultado === 'downloaded') toast.success('Imagem baixada!');
    }

    function refDaSelecao(context) {
      const base = book.name + ' ' + (chapterIndex + 1);
      const lista = indicesDe(context).slice().sort((a, b) => a - b);
      if (!lista.length) return base;
      const partes = [];
      let ini = lista[0];
      let fim = lista[0];
      for (let k = 1; k <= lista.length; k++) {
        if (k < lista.length && lista[k] === fim + 1) {
          fim = lista[k];
          continue;
        }
        partes.push(ini === fim ? String(ini + 1) : (ini + 1) + '-' + (fim + 1));
        ini = lista[k];
        fim = lista[k];
      }
      return base + ':' + partes.join(', ');
    }

    function handleDiarySelection(context) {
      const lista = indicesDe(context);
      if (!lista.length) return;
      openDiaryPicker({ bookIndex, bookName: book.name, chapterIndex, verseIndex: lista[0], verseIndexes: lista });
    }

    function handleNoteSelection(context) {
      const lista = indicesDe(context);
      if (!lista.length) return;
      if (lista.length > 1) {
        toast.info('Para anotar, selecione um versículo por vez.');
        return;
      }
      openVerseNoteEditor({ bookIndex, bookName: book.name, chapterIndex, verseIndex: lista[0], verseText: verses[lista[0]] });
    }

    function handleFavoriteSelection(context) {
      const lista = indicesDe(context);
      if (!lista.length) return;
      const todos = lista.every((i) => favoritesRepository.isFavorite(bookIndex, chapterIndex, i));
      let mudou = 0;
      let primeira = true;
      for (const i of lista) {
        const antes = favoritesRepository.isFavorite(bookIndex, chapterIndex, i);
        if (todos ? !antes : antes) continue;
        const depois = favoritesRepository.toggleFavorite({
          bookIndex,
          bookName: book.name,
          chapterIndex,
          verseIndex: i,
          verseText: verses[i],
        });
        if (primeira && depois === antes) return; // sem mudança (por exemplo, sem login)
        primeira = false;
        if (depois !== antes) mudou++;
      }
      if (!mudou) return;
      if (todos) toast.success(mudou > 1 ? mudou + ' favoritos removidos' : 'Favorito removido');
      else toast.success(mudou > 1 ? mudou + ' versículos favoritados!' : 'Favoritado!');
    }

    function indicesDe(context) {
      if (!context) return [];
      if (context.verseIndexes && context.verseIndexes.length) return context.verseIndexes;
      return context.verseIndex !== undefined ? [context.verseIndex] : [];
    }

    function handleHighlightSelection(colorId, context) {
      const lista = indicesDe(context);
      const cor = colorId ? HIGHLIGHT_COLORS.find((x) => x.id === colorId) : null;
      lista.forEach((idx) => {
        if (colorId) highlightRepository.set(bookIndex, chapterIndex, idx, colorId);
        else highlightRepository.remove(bookIndex, chapterIndex, idx);
        if (verseEls[idx]) {
          verseEls[idx].style.background = cor ? cor.hex + '33' : '';
          verseEls[idx].style.fontWeight = cor ? '700' : '';
        }
      });
    }

    const detachSelectionToolbar = attachSelectionToolbar(readContent, {
      onShare: handleShareSelection,
      onExplain: handleExplainSelection,
      onPrint: handlePrintSelection,
      onImage: handleImageSelection,
      onFullExplain: handleFullExplainSelection,
      onHighlight: handleHighlightSelection,
      onFavorite: handleFavoriteSelection,
      onNote: handleNoteSelection,
      onDiary: handleDiarySelection,
      onReady: (fn, fechar) => { showToolbarForVerse = fn; fecharBarra = fechar; },
      onDismiss: limparSelecao,
    });

    // Todos os controles já foram localizados e receberam seus eventos.
    syncReadToolbarPosition();
    landscapeQuery.addEventListener('change', syncReadToolbarPosition);

    // Cleanup: para a leitura em voz alta, desliga wake lock/áudio
    // silencioso/media session, e remove os listeners de seleção de
    // texto ao sair da tela.
    return () => {
      clearTitleStudyHighlight();
      landscapeQuery.removeEventListener('change', syncReadToolbarPosition);
      restoreReadToolbar();
      restoreBookGroup();

      stopSpeech('stop');

      window.removeEventListener('open-verse', openVerseFromFavorite);
      window.removeEventListener('media-notification-prev', nativeMediaPrev);
      window.removeEventListener('media-notification-next', nativeMediaNext);
      window.removeEventListener('media-notification-play', nativeMediaPlay);
      window.removeEventListener('media-notification-verse-changed', nativeVerseChanged);
      window.removeEventListener('media-notification-playback-state', nativePlaybackStateChanged);
      window.removeEventListener('media-notification-chapter-complete', nativeChapterComplete);
      window.removeEventListener('media-notification-prev-chapter', nativeMediaPrevChapter);
      window.removeEventListener('media-notification-next-chapter', nativeMediaNextChapter);
      window.removeEventListener('media-notification-pause', nativeMediaPause);
      window.removeEventListener('media-notification-stop', nativeMediaStop);
      document.removeEventListener('visibilitychange', handleSpeechVisibilityChange);

      detachSelectionToolbar();
      detachWakeLockReacquire();
      releaseWakeLock();
      stopKeepAlive();
      clearOwnedMediaSession();
    };
  },
};
