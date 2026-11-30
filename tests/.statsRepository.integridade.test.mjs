import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const caminho = 'www/js/data-access/statsRepository.js';
const fonte = fs.readFileSync(caminho, 'utf8');

const estado = {
  store: new Map(),
  indisponivel: false,
  falharGravacao: false,
  alterarNaProximaLeitura: null,
  alterarNaLeituraNumero: null,
  leituras: 0,
};

globalThis.__statsTest = estado;

function dataURL(source) {
  return `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
}

const storageURL = dataURL(`
const estado = globalThis.__statsTest;

export function getItemStatus(key) {
  estado.leituras++;

  if (
    estado.alterarNaProximaLeitura &&
    estado.leituras >= estado.alterarNaLeituraNumero
  ) {
    estado.store.set(key, estado.alterarNaProximaLeitura);
    estado.alterarNaProximaLeitura = null;
    estado.alterarNaLeituraNumero = null;
  }

  if (estado.indisponivel) {
    return { status: 'unavailable', value: null, raw: null };
  }

  if (!estado.store.has(key)) {
    return { status: 'missing', value: null, raw: null };
  }

  const raw = estado.store.get(key);

  try {
    const parsed = JSON.parse(raw);
    const value = parsed && typeof parsed === 'object' &&
      'v' in parsed && 'data' in parsed ? parsed.data : parsed;

    return { status: 'ok', value, raw };
  } catch {
    return { status: 'corrupt', value: null, raw };
  }
}

export function setItem(key, value) {
  if (estado.indisponivel || estado.falharGravacao) return false;

  estado.store.set(key, JSON.stringify({ v: 1, data: value }));
  return true;
}
`);

const ajustado = fonte.replace(
  /from\s+(['"])\.\.\/utils\/storage\.js\1/,
  `from ${JSON.stringify(storageURL)}`
);

assert.notEqual(ajustado, fonte, 'Importação do storage não foi substituída');

const modulo = await import(dataURL(ajustado));
const repo = modulo.statsRepository;

const CHAVE = 'bibliaAppStats';

const padrao = {
  readVerses: [],
  audioVerses: [],
  prayerCount: 0,
  readDays: [],
  bestStreak: 0,
  perfectQuizCount: 0,
};

function limpar() {
  estado.store.clear();
  estado.indisponivel = false;
  estado.falharGravacao = false;
  estado.alterarNaProximaLeitura = null;
  estado.alterarNaLeituraNumero = null;
  estado.leituras = 0;
}

function gravar(stats) {
  estado.store.set(CHAVE, JSON.stringify({ v: 1, data: stats }));
}

function lerDados() {
  const raw = estado.store.get(CHAVE);
  return raw ? JSON.parse(raw).data : null;
}

test('chave ausente retorna estado inicial válido', () => {
  limpar();

  const state = repo.getStatsState();

  assert.equal(state.ok, true);
  assert.deepEqual(state.stats, padrao);
  assert.equal(state.streak, 0);
  assert.equal(state.motivo, null);
});

test('estatísticas válidas são lidas integralmente', () => {
  limpar();

  const dados = {
    readVerses: ['42-0-0', '42-0-1'],
    audioVerses: ['42-0-0'],
    prayerCount: 7,
    readDays: ['2026-11-29', '2026-11-30'],
    bestStreak: 5,
    perfectQuizCount: 3,
  };

  gravar(dados);

  const state = repo.getStatsState();

  assert.equal(state.ok, true);
  assert.deepEqual(state.stats, dados);
  assert.equal(state.stats.prayerCount, 7);
  assert.equal(state.stats.perfectQuizCount, 3);
});

test('JSON corrompido bloqueia leitura e preserva conteúdo', () => {
  limpar();

  const original = '{json-corrompido';
  estado.store.set(CHAVE, original);

  const state = repo.getStatsState();

  assert.equal(state.ok, false);
  assert.equal(state.stats, null);
  assert.equal(state.motivo, 'dados-corrompidos');
  assert.equal(estado.store.get(CHAVE), original);
});

test('armazenamento indisponível não é confundido com dados vazios', () => {
  limpar();
  estado.indisponivel = true;

  const state = repo.getStatsState();

  assert.equal(state.ok, false);
  assert.equal(state.stats, null);
  assert.equal(state.motivo, 'storage-indisponivel');
  assert.equal(repo.getReadVersesCount(), null);
  assert.equal(repo.getPrayerCount(), null);
});

test('estrutura inválida é protegida sem ser sobrescrita', () => {
  limpar();

  const original = JSON.stringify({
    v: 1,
    data: ['não é um objeto de estatísticas'],
  });

  estado.store.set(CHAVE, original);

  assert.equal(repo.getStatsState().ok, false);
  assert.equal(repo.incrementPrayerCount(), null);
  assert.equal(estado.store.get(CHAVE), original);
});

test('contador inválido impede leitura como estatística válida', () => {
  limpar();

  gravar({ ...padrao, prayerCount: -4 });

  const state = repo.getStatsState();

  assert.equal(state.ok, false);
  assert.equal(state.motivo, 'contador-invalido-prayerCount');
});

test('datas inválidas na atividade bloqueiam o estado', () => {
  limpar();

  gravar({ ...padrao, readDays: ['2026-02-31'] });

  const state = repo.getStatsState();

  assert.equal(state.ok, false);
  assert.equal(state.motivo, 'listas-invalidas');
});

test('gravação válida de oração é confirmada', () => {
  limpar();

  assert.equal(repo.incrementPrayerCount(), 1);
  assert.equal(lerDados().prayerCount, 1);
  assert.equal(repo.incrementPrayerCount(), 2);
  assert.equal(lerDados().prayerCount, 2);
});

test('falha de gravação não informa sucesso', () => {
  limpar();
  estado.falharGravacao = true;

  assert.equal(repo.incrementPrayerCount(), null);
  assert.equal(estado.store.has(CHAVE), false);
});

test('mudança concorrente entre leitura e gravação não é sobrescrita', () => {
  limpar();

  const original = {
    ...padrao,
    prayerCount: 2,
  };

  gravar(original);

  const versaoMaisRecente = JSON.stringify({
    v: 1,
    data: { ...padrao, prayerCount: 9 },
  });

  estado.alterarNaProximaLeitura = versaoMaisRecente;
  estado.alterarNaLeituraNumero = estado.leituras + 2;

  assert.equal(repo.incrementPrayerCount(), null);
  assert.deepEqual(lerDados(), { ...padrao, prayerCount: 9 });
});

test('marcação de versículo evita duplicação', () => {
  limpar();

  assert.equal(repo.markVerseRead(42, 0, 0), 1);
  assert.equal(repo.markVerseRead(42, 0, 0), 1);
  assert.deepEqual(lerDados().readVerses, ['42-0-0']);
});

test('exportação preserva o formato esperado pelo backup', () => {
  limpar();

  const dados = {
    ...padrao,
    readDays: ['2026-11-29'],
    bestStreak: 4,
  };

  gravar(dados);

  assert.deepEqual(repo.exportReading(), {
    readDays: ['2026-11-29'],
    bestStreak: 4,
  });
});

test('exportação protegida retorna null em vez de backup incompleto', () => {
  limpar();
  estado.indisponivel = true;

  assert.equal(repo.exportReading(), null);
});

test('importação inválida não altera estatísticas', () => {
  limpar();

  gravar({ ...padrao, prayerCount: 3 });
  const antes = estado.store.get(CHAVE);

  const resultado = repo.importReading({
    readDays: ['data-inválida'],
    bestStreak: 10,
  });

  assert.equal(resultado.ok, false);
  assert.equal(estado.store.get(CHAVE), antes);
});

test('importação válida mescla dias e preserva melhor sequência', () => {
  limpar();

  gravar({
    ...padrao,
    readDays: ['2026-11-28'],
    bestStreak: 3,
  });

  const resultado = repo.importReading({
    readDays: ['2026-11-28', '2026-11-29'],
    bestStreak: 6,
  });

  assert.equal(resultado.ok, true);
  assert.equal(resultado.adicionados, 1);
  assert.deepEqual(lerDados().readDays, ['2026-11-28', '2026-11-29']);
  assert.equal(lerDados().bestStreak, 6);
});

test('resultado de quiz perfeito incrementa contador', () => {
  limpar();

  assert.equal(repo.registerQuizResult(10, 10), true);
  assert.equal(lerDados().perfectQuizCount, 1);
});

test('resultado de quiz não perfeito não incrementa contador', () => {
  limpar();

  assert.equal(repo.registerQuizResult(8, 10), true);
  assert.equal(lerDados(), null);
});

test('métodos de consulta retornam null quando dados estão protegidos', () => {
  limpar();

  estado.store.set(CHAVE, '{inválido');

  assert.equal(repo.getStats(), null);
  assert.equal(repo.getReadVersesCount(), null);
  assert.equal(repo.getAudioVersesCount(), null);
  assert.equal(repo.getPrayerCount(), null);
  assert.equal(repo.getStreak(), null);
  assert.equal(repo.getBestStreak(), null);
  assert.equal(repo.getPerfectQuizCount(), null);
  assert.deepEqual(repo.getWeekActivity(), []);
});
