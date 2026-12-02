import { getItemStatus, setItem } from '../utils/storage.js';

const STORAGE_KEY = 'bibliaAppStats';

const DEFAULT_STATS = {
  readVerses: [],
  audioVerses: [],
  prayerCount: 0,
  readDays: [],
  bestStreak: 0,
  perfectQuizCount: 0,
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' &&
    !Array.isArray(value);
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function validateStats(saved) {
  if (!isPlainObject(saved)) {
    return { ok: false, motivo: 'estrutura-invalida' };
  }

  const stats = { ...DEFAULT_STATS, ...saved };

  if (
    !Array.isArray(stats.readVerses) ||
    !stats.readVerses.every(item => typeof item === 'string') ||
    !Array.isArray(stats.audioVerses) ||
    !stats.audioVerses.every(item => typeof item === 'string') ||
    !Array.isArray(stats.readDays) ||
    !stats.readDays.every(isValidDate)
  ) {
    return { ok: false, motivo: 'listas-invalidas' };
  }

  for (const key of ['prayerCount', 'bestStreak', 'perfectQuizCount']) {
    if (
      !Number.isSafeInteger(stats[key]) ||
      stats[key] < 0
    ) {
      return { ok: false, motivo: `contador-invalido-${key}` };
    }
  }

  return { ok: true, stats };
}

function readStatsState() {
  const result = getItemStatus(STORAGE_KEY);

  if (result.status === 'unavailable') {
    return { ok: false, stats: null, raw: null, motivo: 'storage-indisponivel' };
  }

  if (result.status === 'corrupt') {
    return { ok: false, stats: null, raw: result.raw, motivo: 'dados-corrompidos' };
  }

  if (result.status === 'missing') {
    return {
      ok: true,
      stats: clone(DEFAULT_STATS),
      raw: null,
      motivo: null,
    };
  }

  const validated = validateStats(result.value);

  if (!validated.ok) {
    return {
      ok: false,
      stats: null,
      raw: result.raw,
      motivo: validated.motivo,
    };
  }

  return {
    ok: true,
    stats: validated.stats,
    raw: result.raw,
    motivo: null,
  };
}

function calcularStreak(readDays) {
  const dias = new Set(readDays);
  if (dias.size === 0) return 0;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const isoHoje = hoje.toISOString().slice(0, 10);

  const ontem = new Date(hoje);
  ontem.setDate(ontem.getDate() - 1);
  const isoOntem = ontem.toISOString().slice(0, 10);

  if (!dias.has(isoHoje) && !dias.has(isoOntem)) return 0;

  let contagem = 0;
  const cursor = dias.has(isoHoje) ? new Date(hoje) : new Date(ontem);

  while (dias.has(cursor.toISOString().slice(0, 10))) {
    contagem++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return contagem;
}

function writeStats(stats, expectedRaw) {
  const current = getItemStatus(STORAGE_KEY);

  if (current.status === 'unavailable' || current.status === 'corrupt') {
    return false;
  }

  if (current.raw !== expectedRaw) {
    return false;
  }

  const validated = validateStats(stats);
  if (!validated.ok) return false;

  if (!setItem(STORAGE_KEY, validated.stats)) {
    return false;
  }

  const confirmation = getItemStatus(STORAGE_KEY);
  if (confirmation.status !== 'ok') return false;

  return JSON.stringify(confirmation.value) ===
    JSON.stringify(validated.stats);
}

function verseId(bookIndex, chapterIndex, verseIndex) {
  return `${bookIndex}-${chapterIndex}-${verseIndex}`;
}

function hojeISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function notifyReadingToday() {
  try {
    window.dispatchEvent(new CustomEvent('biblia:leitura-do-dia'));
  } catch (_e) {
    // Ambiente sem eventos do navegador.
  }
}

function getReadableStats() {
  const state = readStatsState();
  return state.ok ? state.stats : null;
}

export const statsRepository = {
  getStatsState() {
    const state = readStatsState();

    if (!state.ok) {
      return {
        ok: false,
        stats: null,
        streak: null,
        motivo: state.motivo,
      };
    }

    return {
      ok: true,
      stats: clone(state.stats),
      streak: calcularStreak(state.stats.readDays),
      motivo: null,
    };
  },

  getStats() {
    const stats = getReadableStats();
    return stats ? clone(stats) : null;
  },

  getReadVersesCount() {
    const stats = getReadableStats();
    return stats ? stats.readVerses.length : null;
  },

  markVerseRead(bookIndex, chapterIndex, verseIndex) {
    const state = readStatsState();
    if (!state.ok) return null;

    const stats = state.stats;
    const id = verseId(bookIndex, chapterIndex, verseIndex);

    if (!stats.readVerses.includes(id)) {
      stats.readVerses.push(id);
      if (!writeStats(stats, state.raw)) return null;
    }

    return stats.readVerses.length;
  },

  getAudioVersesCount() {
    const stats = getReadableStats();
    return stats ? stats.audioVerses.length : null;
  },

  markAudioVerse(bookIndex, chapterIndex, verseIndex) {
    const state = readStatsState();
    if (!state.ok) return null;

    const stats = state.stats;
    const id = verseId(bookIndex, chapterIndex, verseIndex);

    if (!stats.audioVerses.includes(id)) {
      stats.audioVerses.push(id);
      if (!writeStats(stats, state.raw)) return null;
    }

    return stats.audioVerses.length;
  },

  incrementPrayerCount() {
    const state = readStatsState();
    if (!state.ok) return null;

    const stats = state.stats;
    stats.prayerCount += 1;

    return writeStats(stats, state.raw) ? stats.prayerCount : null;
  },

  getPrayerCount() {
    const stats = getReadableStats();
    return stats ? stats.prayerCount : null;
  },

  registerActivityToday() {
    const state = readStatsState();
    if (!state.ok) return false;

    const stats = state.stats;
    const hoje = hojeISO();
    const novoDia = !stats.readDays.includes(hoje);

    if (novoDia) stats.readDays.push(hoje);

    const streakAtual = calcularStreak(stats.readDays);
    if (streakAtual > stats.bestStreak) {
      stats.bestStreak = streakAtual;
    }

    if (!writeStats(stats, state.raw)) return false;

    if (novoDia) notifyReadingToday();
    return true;
  },

  exportReading() {
    const stats = getReadableStats();
    if (!stats) return null;

    return {
      readDays: [...stats.readDays],
      bestStreak: stats.bestStreak,
    };
  },

  importReading(incoming) {
    if (
      !isPlainObject(incoming) ||
      !Array.isArray(incoming.readDays) ||
      !incoming.readDays.every(isValidDate) ||
      !Number.isSafeInteger(incoming.bestStreak) ||
      incoming.bestStreak < 0
    ) {
      return { adicionados: 0, ok: false, motivo: 'dados-de-importacao-invalidos' };
    }

    const state = readStatsState();
    if (!state.ok) {
      return { adicionados: 0, ok: false, motivo: state.motivo };
    }

    const stats = state.stats;
    const hoje = hojeISO();
    const diasAnteriores = new Set(stats.readDays);
    const uniao = new Set(stats.readDays);

    for (const dia of incoming.readDays) uniao.add(dia);

    const adicionados = uniao.size - diasAnteriores.size;

    if (adicionados === 0 && incoming.bestStreak <= stats.bestStreak) {
      return { adicionados: 0, ok: true };
    }

    const hojeEntrou = uniao.has(hoje) && !diasAnteriores.has(hoje);
    stats.readDays = Array.from(uniao).sort();
    stats.bestStreak = Math.max(
      stats.bestStreak,
      incoming.bestStreak,
      calcularStreak(stats.readDays)
    );

    if (!writeStats(stats, state.raw)) {
      return { adicionados: 0, ok: false, motivo: 'falha-ao-gravar' };
    }

    if (hojeEntrou) notifyReadingToday();

    return { adicionados, ok: true };
  },

  hasReadToday() {
    const stats = getReadableStats();
    return stats ? stats.readDays.includes(hojeISO()) : null;
  },

  getStreak() {
    const stats = getReadableStats();
    return stats ? calcularStreak(stats.readDays) : null;
  },

  getBestStreak() {
    const stats = getReadableStats();
    return stats ? stats.bestStreak : null;
  },

  registerQuizResult(score, total) {
    const state = readStatsState();
    if (!state.ok) return false;

    if (
      !Number.isSafeInteger(score) ||
      !Number.isSafeInteger(total) ||
      total <= 0 ||
      score !== total
    ) {
      return true;
    }

    const stats = state.stats;
    stats.perfectQuizCount += 1;

    return writeStats(stats, state.raw);
  },

  getPerfectQuizCount() {
    const stats = getReadableStats();
    return stats ? stats.perfectQuizCount : null;
  },

  getWeekActivity() {
    const stats = getReadableStats();
    if (!stats) return [];

    const dias = new Set(stats.readDays);
    const nomes = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    const resultado = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      resultado.push({
        iso,
        label: nomes[d.getDay()],
        active: dias.has(iso),
      });
    }

    return resultado;
  },
};
