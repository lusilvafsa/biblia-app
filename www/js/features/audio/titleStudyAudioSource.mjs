import { getTitleIndex } from '../../data-access/titleRepository.js';
import { getChapterFromVersion } from '../../data-access/bibleRepository.js';
import { getBibleVersionMeta } from '../../state/bibleVersion.js';
import { referenciaParaFala, normalizarReferenciasBiblicasParaFala } from '../../utils/bibleReferenceSpeech.js';

function limparTexto(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

export function splitStudyParagraphs(value) {
  if (typeof value !== 'string' || !value.trim()) return [];
  return value.replace(/\r\n?/g, '\n')
    .split(/\n[\t ]*\n+/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean);
}

export function studyParagraphTarget(target, index, total) {
  return total > 1 ? `${target}-${index + 1}` : target;
}

export function referenceAudioTarget(index) {
  return index === 0 ? 'references' : `references-${index + 1}`;
}

export function getEffectiveStudyEndVerse(entry, verses) {
  const requestedEnd = Number(entry.endVerse);
  if (!Array.isArray(verses) || verses.length === 0) return requestedEnd;

  return Math.min(
    requestedEnd || verses.length,
    verses.length
  );
}

export function formatStudyReference(entry, endVerse = entry.endVerse) {
  const startVerse = Number(entry.startVerse);
  const effectiveEnd = Number(endVerse);
  const interval = startVerse === effectiveEnd
    ? `${startVerse}`
    : `${startVerse}–${effectiveEnd}`;

  return `${entry.bookName} ${entry.chapterNumber}:${interval}`;
}

export function getEffectiveStudyReference(entry, verses) {
  const endVerse = getEffectiveStudyEndVerse(entry, verses);
  return formatStudyReference(entry, endVerse);
}

export function buildTitleStudyAudioQueueSegments(entry, verses, nextEntry = null) {
  const currentReference = referenciaParaFala(getEffectiveStudyReference(entry, verses));
  const segments = [
    { text: `Vamos iniciar o estudo de ${currentReference}.`, target: null },
    ...buildTitleStudyAudioSegments(entry, verses),
  ];

  const completionText = nextEntry
    ? `Você concluiu o estudo de ${currentReference}. Agora vamos continuar com ${referenciaParaFala(formatStudyReference(nextEntry))}.`
    : 'Você concluiu todos os estudos bíblicos da fila.';

  segments.push({ text: completionText, target: null });
  return segments;
}

export function buildTitleStudyAudioSegments(entry, verses) {
  const segments = [];
  const speechContext = { bookName: entry.bookName, chapterNumber: entry.chapterNumber };
  const add = (text, target = null, contextual = false) => {
    const value = normalizarReferenciasBiblicasParaFala(
      limparTexto(text), contextual ? speechContext : null
    );
    if (value) segments.push({ text: value, target });
  };

  add(entry.title, 'study-title', true);

  const effectiveEnd = getEffectiveStudyEndVerse(entry, verses);
  const intervalo = Number(entry.startVerse) === effectiveEnd
    ? `versículo ${entry.startVerse}`
    : `versículos ${entry.startVerse} a ${effectiveEnd}`;

  add(`Passagem bíblica: ${entry.bookName}, capítulo ${entry.chapterNumber}, ${intervalo}.`);

  if (Array.isArray(verses)) {
    const start = entry.startVerseIndex;
    const end = getEffectiveStudyEndVerse(entry, verses);

    for (let index = start; index < end; index += 1) {
      add(`Versículo ${index + 1}. ${verses[index]}`, `verse-${index + 1}`);
    }
  }

  const study = entry.study;
  const addStudyParagraphs = (content, label, target) => {
    const paragraphs = splitStudyParagraphs(content);
    paragraphs.forEach((paragraph, index) => {
      add(index === 0 ? `${label}. ${paragraph}` : paragraph,
        studyParagraphTarget(target, index, paragraphs.length), true);
    });
  };

  addStudyParagraphs(study.explicacao, 'Explicação', 'study-explicacao');
  addStudyParagraphs(study.contexto, 'Contexto bíblico', 'study-contexto');
  addStudyParagraphs(study.aplicacao, 'Aplicação', 'study-aplicacao');
  addStudyParagraphs(study.conceitos, 'Conceitos importantes', 'study-conceitos');

  if (Array.isArray(study.referencias)) {
    study.referencias.filter(item => item && item.ref).forEach((item, index) => {
      const reference = referenciaParaFala(item.ref);
      const explanation = normalizarReferenciasBiblicasParaFala(
        limparTexto(item.explicacao), speechContext
      );
      add(index === 0 ? `Referências bíblicas relacionadas. ${reference}${explanation ? `. ${explanation}` : ''}`
        : `${reference}${explanation ? `. ${explanation}` : ''}`,
      referenceAudioTarget(index));
    });
  }

  return segments;
}

export async function createTitleStudyAudioSource() {
  // A fila mantém a versão escolhida no momento de sua criação.
  const versionId = getBibleVersionMeta().id;
  const { entries } = await getTitleIndex(versionId);

  // Mantém a ordem canônica e exclui apenas entradas sem estudo narrável.
  const narratableEntries = entries.filter(entry => entry.study);
  let cachedIndex = -1;
  let cachedItemPromise = null;

  if (!narratableEntries.length) {
    throw new Error('Não há estudos disponíveis para narração.');
  }

  return Object.freeze({
    length: narratableEntries.length,

    indexOf(key) {
      return narratableEntries.findIndex(entry => entry.key === key);
    },

    async get(index) {
      if (!Number.isInteger(index) || index < 0 || index >= narratableEntries.length) {
        return null;
      }
      if (cachedIndex === index && cachedItemPromise) return cachedItemPromise;

      const entry = narratableEntries[index];
      const nextEntry = narratableEntries[index + 1] || null;
      cachedIndex = index;
      cachedItemPromise = (async () => {
        const verses = await getChapterFromVersion(versionId, entry.bookIndex, entry.chapterIndex);
        return {
          title: entry.title,
          subtitle: getEffectiveStudyReference(entry, verses),
          queueType: 'title-study',
          versionId,
          entry,
          verses,
          segments: buildTitleStudyAudioQueueSegments(entry, verses, nextEntry)
        };
      })();
      try {
        return await cachedItemPromise;
      } catch (error) {
        if (cachedIndex === index) {
          cachedIndex = -1;
          cachedItemPromise = null;
        }
        throw error;
      }
    }
  });
}
