import assert from 'node:assert/strict';
import fs from 'node:fs';

const estado = {
  store: new Map(),
  indisponiveis: new Set(),
  user: { id: 'usuario-teste' },
  favorites: [],
  plans: {
    'plano-teste': {
      id: 'plano-teste',
      dias: [
        { dia: 1, referencia: 'João 1', foco: 'Teste' },
        { dia: 2, referencia: 'João 2', foco: 'Teste' },
      ],
    },
  },
};

globalThis.__integridade = estado;

function dataURL(codigo) {
  return 'data:text/javascript;base64,' +
    Buffer.from(codigo).toString('base64');
}

function modulo(codigo, substituicoes = {}) {
  const ajustado = codigo.replace(
    /from\s+(['"])([^'"]+)\1/g,
    (trecho, aspas, caminho) => {
      if (!substituicoes[caminho]) {
        throw new Error(`Importação sem simulação: ${caminho}`);
      }
      return `from ${JSON.stringify(substituicoes[caminho])}`;
    },
  );
  return import(dataURL(ajustado));
}

const storageURL = dataURL(`
export const STORAGE_KEYS = {
  highlights: 'biblia:highlights',
  readingPlans: 'biblia:reading-plans',
  favorites: 'biblia:favorites',
  anonymousFavorites: 'biblia:favorites:anonymous'
};

export function getItemStatus(key) {
  const s = globalThis.__integridade;
  if (s.indisponiveis.has(key))
    return { status: 'unavailable', value: null, raw: null };
  if (!s.store.has(key))
    return { status: 'missing', value: null, raw: null };

  const raw = s.store.get(key);
  try {
    const p = JSON.parse(raw);
    const value = p && typeof p === 'object' && 'v' in p && 'data' in p
      ? p.data : p;
    return { status: 'ok', value, raw };
  } catch {
    return { status: 'corrupt', value: null, raw };
  }
}

export function setItem(key, value) {
  const s = globalThis.__integridade;
  if (s.indisponiveis.has(key)) return false;
  s.store.set(key, JSON.stringify({ v: 1, data: value }));
  return true;
}

export function getItem(key, fallback = null) {
  const r = getItemStatus(key);
  return r.status === 'ok' ? r.value : fallback;
}
`);

const supabaseURL = dataURL(`
function consulta() {
  const q = {
    select() { return q; },
    eq() { return q; },
    upsert() { return q; },
    insert() { return q; },
    update() { return q; },
    delete() { return q; },
    order() { return q; },
    limit() { return q; },
    maybeSingle() { return Promise.resolve({ data: null, error: null }); },
    single() { return Promise.resolve({ data: null, error: null }); },
    then(resolve, reject) {
      return Promise.resolve({ data: [], error: null }).then(resolve, reject);
    },
  };
  return q;
}
export const supabase = { from() { return consulta(); } };
`);

const authURL = dataURL(`
export function usuarioAtual() {
  return globalThis.__integridade.user;
}
`);

const planosURL = dataURL(`
export function getReadingPlan(id) {
  return globalThis.__integridade.plans[id] ?? null;
}
`);

const favoritosURL = dataURL(`
export const favoritesRepository = {
  getAll() {
    return [...globalThis.__integridade.favorites];
  },
  async importItems(items) {
    return {
      ok: true, adicionados: 0, atualizados: 0,
      mantidos: items.length, descartados: 0
    };
  }
};
`);

function ler(caminho) {
  return fs.readFileSync(caminho, 'utf8');
}

const highlightURL = dataURL(
  ler('www/js/data-access/.highlightRepository.integridade.candidate.mjs')
    .replace(
      /from\s+(['"])..\/utils\/storage\.js\1/g,
      `from ${JSON.stringify(storageURL)}`,
    )
    .replace(
      /from\s+(['"])..\/supabaseClient\.js\1/g,
      `from ${JSON.stringify(supabaseURL)}`,
    )
    .replace(
      /from\s+(['"])..\/supabaseAuth\.js\1/g,
      `from ${JSON.stringify(authURL)}`,
    ),
);

const planURL = dataURL(
  ler('www/js/data-access/.planProgressRepository.integridade.candidate.mjs')
    .replace(
      /from\s+(['"])..\/utils\/storage\.js\1/g,
      `from ${JSON.stringify(storageURL)}`,
    )
    .replace(
      /from\s+(['"])..\/supabaseClient\.js\1/g,
      `from ${JSON.stringify(supabaseURL)}`,
    )
    .replace(
      /from\s+(['"])..\/supabaseAuth\.js\1/g,
      `from ${JSON.stringify(authURL)}`,
    )
    .replace(
      /from\s+(['"])..\/..\/data\/readingPlans\.js\1/g,
      `from ${JSON.stringify(planosURL)}`,
    ),
);

const statsURL = await (async () => {
  const src = ler('www/js/data-access/.statsRepository.integridade.candidate.mjs');
  const ajustado = src.replace(
    /from\s+(['"])..\/utils\/storage\.js\1/g,
    `from ${JSON.stringify(storageURL)}`,
  ).replace(
    "const estado = getItemStatus(STORAGE_KEY);",
    "const estado = getItemStatus(STORAGE_KEY);",
  );
  return dataURL(ajustado);
})();

const highlight = await import(highlightURL);
const plans = await import(planURL);
const stats = await import(statsURL);

const backupSource = ler('www/js/utils/.backup.integridade.candidate.mjs');
const backupURL = dataURL(backupSource
  .replace(
    /from\s+(['"])..\/data-access\/favoritesRepository\.js\1/g,
    `from ${JSON.stringify(favoritosURL)}`,
  )
  .replace(
    /from\s+(['"])..\/data-access\/highlightRepository\.js\1/g,
    `from ${JSON.stringify(highlightURL)}`,
  )
  .replace(
    /from\s+(['"])..\/supabaseAuth\.js\1/g,
    `from ${JSON.stringify(authURL)}`,
  )
  .replace(
    /from\s+(['"])..\/utils\/storage\.js\1/g,
    `from ${JSON.stringify(storageURL)}`,
  )
  .replace(
    /from\s+(['"])..\/data-access\/planProgressRepository\.js\1/g,
    `from ${JSON.stringify(planURL)}`,
  )
  .replace(
    /from\s+(['"])..\/data-access\/statsRepository\.js\1/g,
    `from ${JSON.stringify(statsURL)}`,
  )
  .replace(
    /from\s+(['"])..\/..\/data\/readingPlans\.js\1/g,
    `from ${JSON.stringify(planosURL)}`,
  ));

const backup = await import(backupURL);

function limparEstado() {
  estado.store.clear();
  estado.indisponiveis.clear();
  estado.favorites = [];
  estado.user = { id: 'usuario-teste' };
}

const testes = [];

function caso(nome, funcao) {
  testes.push({ nome, funcao });
}

caso('Estatísticas rejeitam índices inválidos e evitam duplicação', () => {
  limparEstado();
  const repo = stats.statsRepository;

  assert.equal(repo.markVerseRead(-1, 0, 0), 0);
  assert.equal(repo.markVerseRead(40, 0, 0), 1);
  assert.equal(repo.markVerseRead(40, 0, 0), 1);
  assert.equal(repo.getReadVersesCount(), 1);
});

caso('Estatísticas protegem dados corrompidos', async () => {
  limparEstado();
  estado.store.set('bibliaAppStats', '{corrompido');

  assert.equal(stats.statsRepository.markVerseRead(40, 0, 0), 0);
  assert.throws(() => stats.statsRepository.exportReading());
});

caso('Grifos descartam referências e cores inválidas', async () => {
  limparEstado();
  const repo = highlight.highlightRepository;
  const cor = highlight.HIGHLIGHT_COLORS[0].id;

  const resultado = await repo.importMap({
    '40-0-0': cor,
    '66-0-0': cor,
    '40-0-1': 'cor-inexistente',
  });

  assert.equal(resultado.ok, true);
  assert.ok(resultado.descartados >= 2);
  assert.ok(repo.exportAll()['40-0-0']);
});

caso('Grifos não exportam armazenamento corrompido', () => {
  limparEstado();
  estado.store.set('biblia:highlights:usuario-teste', '{corrompido');
  assert.throws(() => highlight.highlightRepository.exportAll());
});

caso('Planos descartam planos ou dias inexistentes', async () => {
  limparEstado();

  const repo = plans.planProgressRepository;

  const valido = await repo.importPlans({
    'plano-teste': { diasConcluidos: [1] },
  });

  assert.equal(valido.ok, true);
  assert.equal(repo.exportAll()['plano-teste'].diasConcluidos.includes(1), true);

  const invalidos = await repo.importPlans({
    'plano-teste': { diasConcluidos: [99] },
    'plano-inexistente': { diasConcluidos: [1] },
  });

  assert.equal(invalidos.ok, true);
  assert.ok(invalidos.descartados >= 2);
  assert.equal(repo.exportAll()['plano-teste'].diasConcluidos.includes(1), true);
});

caso('Planos não exportam armazenamento corrompido', () => {
  limparEstado();
  estado.store.set('biblia:reading-plans:usuario-teste', '{corrompido');
  assert.throws(() => plans.planProgressRepository.exportAll());
});

caso('Backup rejeita arquivo que não contém JSON válido', async () => {
  limparEstado();
  await assert.rejects(
    backup.importarBackup({
      size: 10,
      text: async () => '{invalido',
    }),
  );
});

caso('Backup importa histórico usando os repositórios candidatos', async () => {
  limparEstado();

  const formato = backupSource.match(/const FORMATO\s*=\s*['"]([^'"]+)['"]/);
  const versao = backupSource.match(/const VERSAO\s*=\s*(\d+)/);

  assert.ok(formato, 'Não foi possível identificar FORMATO no candidato');
  assert.ok(versao, 'Não foi possível identificar VERSAO no candidato');

  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const dados = {
    formato: formato[1],
    versao: Number(versao[1]),
    favoritos: [],
    grifos: {},
    planos: {},
    leitura: { readDays: [ontem], bestStreak: 1 },
  };
  const json = JSON.stringify(dados);

  const resultado = await backup.importarBackup({
    size: Buffer.byteLength(json),
    text: async () => json,
  });

  assert.equal(resultado.ok, true);
  assert.ok(stats.statsRepository.exportReading().readDays.includes(ontem));
});

let falhas = 0;

for (const teste of testes) {
  try {
    await teste.funcao();
    console.log(`OK  ${teste.nome}`);
  } catch (erro) {
    falhas++;
    console.error(`FALHOU  ${teste.nome}`);
    console.error(erro?.stack || erro);
  }
}

console.log(`\nResultado: ${testes.length - falhas}/${testes.length} testes aprovados.`);
if (falhas) process.exitCode = 1;
