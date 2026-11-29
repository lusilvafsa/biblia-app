import { setItem, getItemStatus } from '../utils/storage.js';

const STORAGE_KEY = 'bibliaAppStats';

function criarStatsPadrao() {
  return {
    readVerses: [],
    audioVerses: [],
    prayerCount: 0,
    readDays: [],
    bestStreak: 0,
    perfectQuizCount: 0,
  };
}

function objetoValido(valor) {
  return !!valor && typeof valor === 'object' && !Array.isArray(valor) &&
    Object.getPrototypeOf(valor) === Object.prototype;
}

function dataISOValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia;
}

function versiculoIdValido(valor) {
  if (typeof valor !== 'string' ||
      !/^(0|[1-9]\d?)-(0|[1-9]\d{0,2})-(0|[1-9]\d{0,2})$/.test(valor)) return false;
  const [livro, capitulo, versiculo] = valor.split('-').map(Number);
  return livro >= 0 && livro <= 65 &&
    capitulo >= 0 && capitulo <= 149 &&
    versiculo >= 0 && versiculo <= 999;
}

function dataLocalISO(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function readStatsState() {
  const estado = getItemStatus(STORAGE_KEY);
  if (estado.status === 'missing') {
    return { ok: true, value: criarStatsPadrao(), snapshot: estado };
  }
  if (estado.status !== 'ok' || !objetoValido(estado.value)) {
    return { ok: false, value: criarStatsPadrao(), snapshot: estado };
  }

  const saved = estado.value;
  const arrays = ['readVerses', 'audioVerses', 'readDays'];
  const counters = ['prayerCount', 'bestStreak', 'perfectQuizCount'];
  if (arrays.some((key) => key in saved && !Array.isArray(saved[key])) ||
      ('readVerses' in saved && !saved.readVerses.every(versiculoIdValido)) ||
      ('audioVerses' in saved && !saved.audioVerses.every(versiculoIdValido)) ||
      ('readDays' in saved && !saved.readDays.every(dataISOValida)) ||
      counters.some((key) => key in saved &&
      (!Number.isInteger(saved[key]) || saved[key] < 0))) {
    return { ok: false, value: criarStatsPadrao(), snapshot: estado };
  }

  return {
    ok: true,
    value: {
      readVerses: saved.readVerses || [],
      audioVerses: saved.audioVerses || [],
      prayerCount: saved.prayerCount ?? 0,
      readDays: saved.readDays || [],
      bestStreak: saved.bestStreak ?? 0,
      perfectQuizCount: saved.perfectQuizCount ?? 0,
    },
    snapshot: estado,
  };
}

function readStats() {
  return readStatsState().value;
}

function writeStats(stats, snapshot) {
  const atual = getItemStatus(STORAGE_KEY);
  if (atual.status === 'corrupt' || atual.status === 'unavailable') return false;
  if (snapshot && (atual.status !== snapshot.status || atual.raw !== snapshot.raw)) return false;
  return setItem(STORAGE_KEY, stats) === true;
}

function verseId(bookIndex, chapterIndex, verseIndex) {
  return `${bookIndex}-${chapterIndex}-${verseIndex}`;
}

function hojeISO() {
  return dataLocalISO();
}

function calcularStreak(readDays) {
  const dias = new Set(readDays);
  if (dias.size === 0) return 0;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const isoHoje = dataLocalISO(hoje);

  const ontem = new Date(hoje);
  ontem.setDate(ontem.getDate() - 1);
  const isoOntem = dataLocalISO(ontem);

  if (!dias.has(isoHoje) && !dias.has(isoOntem)) return 0;

  let contagem = 0;
  const cursor = dias.has(isoHoje) ? new Date(hoje) : new Date(ontem);

  while (dias.has(dataLocalISO(cursor))) {
    contagem++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return contagem;
}

export const statsRepository = {
  getReadVersesState() {
    const estado = readStatsState();
    return {
      ok: estado.ok,
      readVerses: estado.ok ? [...estado.value.readVerses] : [],
    };
  },


  getStats() {
    return readStats();
  },

  getStatsState() {
    const estado = readStatsState();
    if (!estado.ok) {
      return { ok: false, stats: null, streak: null };
    }

    return {
      ok: true,
      stats: {
        ...estado.value,
        readVerses: [...estado.value.readVerses],
        audioVerses: [...estado.value.audioVerses],
        readDays: [...estado.value.readDays],
      },
      streak: calcularStreak(estado.value.readDays),
    };
  },

  getReadVersesCount() {
    return readStats().readVerses.length;
  },

  markVerseRead(bookIndex, chapterIndex, verseIndex) {
    const estado = readStatsState();
    if (!estado.ok) return estado.value.readVerses.length;
    const stats = estado.value;
    if (![bookIndex, chapterIndex, verseIndex].every(Number.isInteger) ||
        bookIndex < 0 || bookIndex > 65 || chapterIndex < 0 ||
        chapterIndex > 149 || verseIndex < 0 || verseIndex > 999) return stats.readVerses.length;
    const id = verseId(bookIndex, chapterIndex, verseIndex);

    if (!stats.readVerses.includes(id)) {
      const anterior = stats.readVerses.length;
      stats.readVerses.push(id);
      if (!writeStats(stats, estado.snapshot)) return anterior;
    }

    return stats.readVerses.length;
  },

  getAudioVersesCount() {
    return readStats().audioVerses.length;
  },

  markAudioVerse(bookIndex, chapterIndex, verseIndex) {
    const estado = readStatsState();
    if (!estado.ok) return estado.value.audioVerses.length;
    const stats = estado.value;
    if (![bookIndex, chapterIndex, verseIndex].every(Number.isInteger) ||
        bookIndex < 0 || bookIndex > 65 || chapterIndex < 0 ||
        chapterIndex > 149 || verseIndex < 0 || verseIndex > 999) return stats.audioVerses.length;
    const id = verseId(bookIndex, chapterIndex, verseIndex);

    if (!stats.audioVerses.includes(id)) {
      const anterior = stats.audioVerses.length;
      stats.audioVerses.push(id);
      if (!writeStats(stats, estado.snapshot)) return anterior;
    }

    return stats.audioVerses.length;
  },

  incrementPrayerCount() {
    const estado = readStatsState();
    if (!estado.ok) return estado.value.prayerCount;
    const stats = estado.value;
    const anterior = stats.prayerCount;
    stats.prayerCount += 1;
    if (!writeStats(stats, estado.snapshot)) return anterior;
    return stats.prayerCount;
  },

  getPrayerCount() {
    return readStats().prayerCount;
  },

  /** Registra que houve leitura hoje e atualiza a melhor sequência já
   * alcançada, se a atual for maior. Chamado ao abrir um capítulo. */
  registerActivityToday() {
    const estado = readStatsState();
    if (!estado.ok) return false;
    const stats = estado.value;
    const hoje = hojeISO();

    let novoDia = false;
    if (!stats.readDays.includes(hoje)) {
      stats.readDays.push(hoje);
      novoDia = true;
    }

    const streakAtual = calcularStreak(stats.readDays);
    if (streakAtual > stats.bestStreak) {
      stats.bestStreak = streakAtual;
    }

    const gravado = writeStats(stats, estado.snapshot);
    if (!gravado) return false;
    if (novoDia) {
      try { window.dispatchEvent(new CustomEvent('biblia:leitura-do-dia')); } catch (_e) { /* ignora */ }
    }
    return true;
  },

  exportReading() {
    const estado = readStatsState();
    if (!estado.ok) throw new Error('Não foi possível exportar o histórico de leitura: armazenamento protegido ou inválido.');
    return { readDays: [...estado.value.readDays], bestStreak: estado.value.bestStreak };
  },

  importReading(incoming) {
    if (!objetoValido(incoming) || !Array.isArray(incoming.readDays) ||
        !incoming.readDays.every(dataISOValida) ||
        !Number.isInteger(incoming.bestStreak) || incoming.bestStreak < 0 ||
        incoming.bestStreak > 5000) {
      return { ok: false, adicionados: 0, motivo: 'entrada-invalida' };
    }

    const estado = readStatsState();
    if (!estado.ok) {
      return { ok: false, adicionados: 0, motivo: 'armazenamento-protegido' };
    }
    const stats = estado.value;
    const hoje = hojeISO();
    const uniao = new Set(stats.readDays);
    let adicionados = 0;
    for (const dia of incoming.readDays) {
      if (!uniao.has(dia)) {
        uniao.add(dia);
        adicionados++;
      }
    }
    if (adicionados === 0 && incoming.bestStreak <= stats.bestStreak) {
      return { ok: true, adicionados: 0 };
    }
    const hojeEntrou = uniao.has(hoje) && !stats.readDays.includes(hoje);
    stats.readDays = Array.from(uniao).sort();
    stats.bestStreak = Math.max(stats.bestStreak, incoming.bestStreak, calcularStreak(stats.readDays));
    if (!writeStats(stats, estado.snapshot)) {
      return { ok: false, adicionados: 0, motivo: 'falha-gravacao-local' };
    }
    if (hojeEntrou) {
      try { window.dispatchEvent(new CustomEvent('biblia:leitura-do-dia')); } catch (_e) { /* ignora */ }
    }
    return { ok: true, adicionados };
  },

  hasReadToday() {
    return readStats().readDays.includes(hojeISO());
  },

  getStreak() {
    return calcularStreak(readStats().readDays);
  },

  getBestStreak() {
    return readStats().bestStreak;
  },

  /** Registra o resultado de um quiz concluído; conta como "perfeito"
   * quando o usuário acerta todas as perguntas. */
  registerQuizResult(score, total) {
    const estado = readStatsState();
    if (!estado.ok) return false;
    const stats = estado.value;
    if (!Number.isInteger(total) || total < 1 ||
        !Number.isInteger(score) || score < 0 || score > total) return false;
    if (score === total) {
      stats.perfectQuizCount += 1;
      return writeStats(stats, estado.snapshot);
    }
    return true;
  },

  getPerfectQuizCount() {
    return readStats().perfectQuizCount;
  },

  /** Retorna os últimos 7 dias (do mais antigo ao de hoje), indicando se
   * houve leitura em cada um — usado no resumo "Sua Semana" do Perfil. */
  getWeekActivity() {
    const dias = new Set(readStats().readDays);
    const nomes = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    const resultado = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const iso = dataLocalISO(d);
      resultado.push({ iso, label: nomes[d.getDay()], active: dias.has(iso) });
    }

    return resultado;
  },
};
