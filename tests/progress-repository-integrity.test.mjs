import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const caminho = 'www/js/data-access/progressRepository.js';
const fonte = fs.readFileSync(caminho, 'utf8');

const estado = {
  store: new Map(),
  indisponiveis: new Set(),
  user: { id: 'usuario-progresso-teste' },
  cloud: null,
  upserts: [],
  erroUpsert: false
};

globalThis.__progressTest = estado;

Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true }, configurable: true
});

function dataURL(source) {
  return `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
}

const storageURL = dataURL(`
export const STORAGE_KEYS = { bibleProgress: 'biblia:bible-progress' };

export function getItemStatus(key) {
  const s = globalThis.__progressTest;

  if (s.indisponiveis.has(key))
    return { status: 'unavailable', value: null, raw: null };

  if (!s.store.has(key))
    return { status: 'missing', value: null, raw: null };

  const raw = s.store.get(key);

  try {
    const parsed = JSON.parse(raw);
    const value = parsed && typeof parsed === 'object' && 'v' in parsed && 'data' in parsed
      ? parsed.data : parsed;

    return { status: 'ok', value, raw };
  } catch {
    return { status: 'corrupt', value: null, raw };
  }
}

export function setItem(key, value) {
  const s = globalThis.__progressTest;
  if (s.indisponiveis.has(key)) return false;
  s.store.set(key, JSON.stringify({ v: 1, data: value }));
  return true;
}
`);

const supabaseURL = dataURL(`
export const supabase = {
  from() {
    return {
      select() { return this; },
      eq() { return this; },
      maybeSingle() {
        const s = globalThis.__progressTest;
        return Promise.resolve({ data: s.cloud, error: null });
      },
      upsert(payload) {
        const s = globalThis.__progressTest;
        s.upserts.push(payload);

        return Promise.resolve({
          error: s.erroUpsert ? new Error('Falha simulada') : null
        });
      }
    };
  }
};
`);

const authURL = dataURL(`
export function usuarioAtual() {
  return globalThis.__progressTest.user;
}
`);

async function carregarRepositorio() {
  const substituicoes = {
    '../utils/storage.js': storageURL,
    '../supabaseClient.js': supabaseURL,
    '../supabaseAuth.js': authURL
  };

  const ajustado = fonte.replace(
    /from\s+(['"])([^'"]+)\1/g,
    (trecho, aspas, caminho) => {
      assert.ok(substituicoes[caminho], `Importação não simulada: ${caminho}`);
      return `from ${JSON.stringify(substituicoes[caminho])}`;
    }
  );

  return import(dataURL(ajustado));
}

function limpar() {
  estado.store.clear();
  estado.indisponiveis.clear();
  estado.user = { id: 'usuario-progresso-teste' };
  estado.cloud = null;
  estado.upserts = [];
  estado.erroUpsert = false;
}

function chave() {
  return 'biblia:bible-progress:usuario-progresso-teste';
}

function gravarLocal(progress, updatedAt) {
  estado.store.set(chave(), JSON.stringify({
    v: 1,
    data: { ...progress, ...(updatedAt ? { updatedAt } : {}) }
  }));
}

test('leitura ausente retorna progresso padrão sem gravar', async () => {
  limpar();
  const { progressRepository: repo } = await carregarRepositorio();

  assert.deepEqual(await repo.getProgress(), {
    book: 0, chapter: 0, verse: 0
  });

  assert.equal((await repo.getProgressState()).status, 'missing');
  assert.equal(estado.store.has(chave()), false);
});

test('dados corrompidos bloqueiam gravação e permanecem intactos', async () => {
  limpar();
  estado.store.set(chave(), '{corrompido');
  const original = estado.store.get(chave());

  const { progressRepository: repo } = await carregarRepositorio();

  assert.equal(await repo.saveProgress({ book: 1, chapter: 2, verse: 3 }), false);
  assert.equal(estado.store.get(chave()), original);
});

test('armazenamento indisponível bloqueia gravação', async () => {
  limpar();
  estado.indisponiveis.add(chave());

  const { progressRepository: repo } = await carregarRepositorio();

  assert.equal(await repo.saveProgress({ book: 1, chapter: 2, verse: 3 }), false);
  assert.equal((await repo.getProgressState()).status, 'unavailable');
});

test('gravação local confirma persistência e registra data', async () => {
  limpar();
  const { progressRepository: repo } = await carregarRepositorio();

  assert.equal(await repo.saveProgress({ book: 1, chapter: 2, verse: 3 }), true);

  const state = await repo.getProgressState();

  assert.equal(state.status, 'ok');
  assert.deepEqual(state.progress, { book: 1, chapter: 2, verse: 3 });
  assert.ok(Number.isFinite(Date.parse(state.updatedAt)));
});

test('índices inválidos não substituem o progresso existente', async () => {
  limpar();
  const original = { book: 4, chapter: 2, verse: 7 };
  gravarLocal(original, '2026-11-29T18:00:00.000Z');

  const { progressRepository: repo } = await carregarRepositorio();

  assert.equal(await repo.saveProgress({ book: -1 }), false);
  assert.equal(await repo.saveProgress({ chapter: 1.5 }), false);
  assert.deepEqual((await repo.getProgressState()).progress, original);
});

test('progresso local sem data gera conflito e não é sobrescrito', async () => {
  limpar();
  const local = { book: 1, chapter: 4, verse: 8 };
  gravarLocal(local, null);

  estado.cloud = {
    book: 2, chapter: 3, verse: 5,
    updated_at: '2026-11-29T18:00:00.000Z'
  };

  const original = estado.store.get(chave());
  const { progressRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, false);
  assert.equal(resultado.reason, 'conflito_sem_data_local');
  assert.equal(estado.store.get(chave()), original);
});

test('progresso local mais recente é preservado e enviado à nuvem', async () => {
  limpar();

  const dataLocal = '2026-11-29T20:00:00.000Z';
  const local = { book: 1, chapter: 4, verse: 8 };

  gravarLocal(local, dataLocal);

  estado.cloud = {
    book: 2, chapter: 3, verse: 5,
    updated_at: '2026-11-29T18:00:00.000Z'
  };

  const { progressRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, true);
  assert.deepEqual(resultado.progress, local);
  assert.equal(estado.upserts.length, 1);
  assert.equal(estado.upserts[0].updated_at, dataLocal);
});

test('progresso remoto mais recente atualiza o armazenamento local', async () => {
  limpar();

  gravarLocal(
    { book: 1, chapter: 2, verse: 3 },
    '2026-11-29T17:00:00.000Z'
  );

  estado.cloud = {
    book: 3, chapter: 4, verse: 5,
    updated_at: '2026-11-29T19:00:00.000Z'
  };

  const { progressRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, true);
  assert.deepEqual(resultado.progress, { book: 3, chapter: 4, verse: 5 });
  assert.equal((await repo.getProgressState()).updatedAt, estado.cloud.updated_at);
});

test('falha no envio à nuvem é informada no resultado detalhado', async () => {
  limpar();

  gravarLocal(
    { book: 1, chapter: 2, verse: 3 },
    '2026-11-29T20:00:00.000Z'
  );

  estado.cloud = {
    book: 2, chapter: 2, verse: 2,
    updated_at: '2026-11-29T18:00:00.000Z'
  };

  estado.erroUpsert = true;

  const { progressRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, false);
  assert.equal(resultado.reason, 'falha_ao_atualizar_nuvem');
});
