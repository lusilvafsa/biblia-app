import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const caminho = 'www/js/data-access/favoritesRepository.js';
const fonte = fs.readFileSync(caminho, 'utf8');

const estado = {
  store: new Map(),
  indisponiveis: new Set(),
  user: { id: 'usuario-favoritos-teste' },
  cloud: [],
  upserts: [],
  deletes: [],
  erroUpsert: false,
  erroSelect: false,
  erroDelete: false,
  deleteGate: null,
};

globalThis.__favoritesTest = estado;

Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true },
  configurable: true,
});

function dataURL(source) {
  return `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
}

const storageURL = dataURL(`
export const STORAGE_KEYS = {
  favorites: 'biblia:favorites',
  anonymousFavorites: 'biblia:favorites:anonymous'
};

export function getItemStatus(key) {
  const s = globalThis.__favoritesTest;

  if (s.indisponiveis.has(key))
    return { status: 'unavailable', value: null, raw: null };

  if (!s.store.has(key))
    return { status: 'missing', value: null, raw: null };

  const raw = s.store.get(key);

  try {
    const parsed = JSON.parse(raw);
    const value = parsed && typeof parsed === 'object' &&
      'v' in parsed && 'data' in parsed ? parsed.data : parsed;

    return { status: 'ok', value, raw };
  } catch {
    return { status: 'corrupt', value: null, raw };
  }
}

export function getItem(key, fallback = null) {
  const result = getItemStatus(key);
  return result.status === 'ok' ? result.value : fallback;
}

export function setItem(key, value) {
  const s = globalThis.__favoritesTest;
  if (s.indisponiveis.has(key)) return false;

  s.store.set(key, JSON.stringify({ v: 1, data: value }));
  return true;
}
`);

const supabaseURL = dataURL(`
export const supabase = {
  from(table) {
    const s = globalThis.__favoritesTest;
    const query = { operation: null, filters: [], payload: null };

    const builder = {
      select() {
        query.operation = 'select';
        return builder;
      },
      eq(field, value) {
        query.filters.push([field, value]);
        return builder;
      },
      upsert(payload) {
        query.operation = 'upsert';
        query.payload = payload;
        s.upserts.push({ table, payload });

        return Promise.resolve({
          error: s.erroUpsert ? new Error('Falha simulada no upsert') : null
        });
      },
      delete() {
        query.operation = 'delete';
        return builder;
      },
      then(resolve, reject) {
        if (query.operation === 'select') {
          const userFilter = query.filters.find(([field]) => field === 'user_id');
          const userId = userFilter?.[1];

          const result = s.erroSelect
            ? { data: null, error: new Error('Falha simulada na leitura') }
            : {
                data: s.cloud.filter(row => row.user_id === userId),
                error: null
              };

          return Promise.resolve(result).then(resolve, reject);
        }

        if (query.operation === 'delete') {
          const filters = Object.fromEntries(query.filters);
          s.deletes.push({ table, filters });

          if (s.erroDelete) {
            return Promise.resolve({
              error: new Error('Falha simulada na exclusão')
            }).then(resolve, reject);
          }

          const concluirExclusao = () => {
            s.cloud = s.cloud.filter(row =>
              row.user_id !== filters.user_id || row.id !== filters.id
            );
            return { error: null };
          };

          if (s.deleteGate) {
            return s.deleteGate.then(concluirExclusao).then(resolve, reject);
          }

          return Promise.resolve(concluirExclusao()).then(resolve, reject);
        }

        return Promise.resolve({ data: null, error: null }).then(resolve, reject);
      }
    };

    return builder;
  }
};
`);

const authURL = dataURL(`
export function usuarioAtual() {
  return globalThis.__favoritesTest.user;
}
`);

async function carregarRepositorio() {
  const substituicoes = {
    '../utils/storage.js': storageURL,
    '../supabaseClient.js': supabaseURL,
    '../supabaseAuth.js': authURL,
  };

  const ajustado = fonte.replace(
    /from\s+(['"])([^'"]+)\1/g,
    (trecho, aspas, caminhoImportado) => {
      assert.ok(
        substituicoes[caminhoImportado],
        `Importação não simulada: ${caminhoImportado}`
      );
      return `from ${JSON.stringify(substituicoes[caminhoImportado])}`;
    }
  );

  return import(dataURL(ajustado));
}

function limpar() {
  estado.store.clear();
  estado.indisponiveis.clear();
  estado.user = { id: 'usuario-favoritos-teste' };
  estado.cloud = [];
  estado.upserts = [];
  estado.deletes = [];
  estado.erroUpsert = false;
  estado.erroSelect = false;
  estado.erroDelete = false;
  estado.deleteGate = null;
  globalThis.navigator.onLine = true;
}

function chave(userId = estado.user?.id) {
  return userId
    ? `biblia:favorites:${userId}`
    : 'biblia:favorites:anonymous';
}

function itemValido(overrides = {}) {
  const data = '2026-11-29T20:00:00.000Z';

  return {
    id: '42-0-0',
    bookIndex: 42,
    bookName: 'Mateus',
    chapterIndex: 0,
    verseIndex: 0,
    reference: 'Mateus 1:1',
    text: 'Texto bíblico de teste.',
    favorite: true,
    note: '',
    createdAt: data,
    updatedAt: data,
    ...overrides,
  };
}

function gravarLocal(items, userId = estado.user?.id) {
  estado.store.set(chave(userId), JSON.stringify({
    v: 1,
    data: items,
  }));
}

const info = {
  bookIndex: 42,
  bookName: 'Mateus',
  chapterIndex: 0,
  verseIndex: 0,
  verseText: 'Texto bíblico de teste.',
};

test('dados corrompidos bloqueiam escrita e permanecem intactos', async () => {
  limpar();
  const original = '{json-corrompido';
  estado.store.set(chave(), original);

  const { favoritesRepository: repo } = await carregarRepositorio();

  assert.equal(repo.toggleFavorite(info), null);
  assert.equal(estado.store.get(chave()), original);
  assert.equal(estado.upserts.length, 0);
});

test('armazenamento indisponível bloqueia escrita', async () => {
  limpar();
  estado.indisponiveis.add(chave());

  const { favoritesRepository: repo } = await carregarRepositorio();

  assert.equal(repo.toggleFavorite(info), null);
  assert.equal(estado.store.has(chave()), false);
  assert.equal(estado.upserts.length, 0);
});

test('registros inválidos são preservados durante uma gravação válida', async () => {
  limpar();

  const invalido = {
    id: 'registro-incompleto',
    favorite: true,
  };

  gravarLocal([invalido]);

  const { favoritesRepository: repo } = await carregarRepositorio();

  const resultado = repo.saveNote(info, 'Anotação de teste');

  assert.ok(resultado);
  assert.equal(resultado.note, 'Anotação de teste');

  const persistido = JSON.parse(estado.store.get(chave()));
  assert.equal(persistido.data.length, 2);
  assert.ok(persistido.data.some(item =>
    JSON.stringify(item) === JSON.stringify(invalido)
  ));
  assert.ok(persistido.data.some(item =>
    item.id === '42-0-0' && item.note === 'Anotação de teste'
  ));
});

test('sincronização usa somente a chave da conta informada', async () => {
  limpar();

  const userA = { id: 'conta-a' };
  const userB = { id: 'conta-b' };

  gravarLocal([itemValido()], userA.id);

  estado.user = userB;

  const { favoritesRepository: repo } = await carregarRepositorio();

  await repo.syncWithCloud(userA);

  assert.ok(estado.store.has(chave(userA.id)));
  assert.equal(estado.store.has(chave(userB.id)), false);
  assert.ok(estado.upserts.every(({ payload }) =>
    Array.isArray(payload)
      ? payload.every(row => row.user_id === userA.id)
      : payload.user_id === userA.id
  ));
});

test('sincronização não envia registros locais inválidos', async () => {
  limpar();

  gravarLocal([
    itemValido(),
    { id: 'invalido', favorite: true },
  ]);

  const { favoritesRepository: repo } = await carregarRepositorio();

  await repo.syncWithCloud(estado.user);

  assert.equal(estado.upserts.length, 1);

  const enviados = estado.upserts[0].payload;
  assert.ok(enviados.every(row => row.id === '42-0-0'));
  assert.ok(enviados.every(row => row.user_id === estado.user.id));
});

test('falha na leitura remota não apaga os dados locais', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  const original = estado.store.get(chave());

  estado.erroSelect = true;

  const { favoritesRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user);

  assert.deepEqual(JSON.parse(estado.store.get(chave())), JSON.parse(original));
  assert.equal(resultado, null);
});

test('exclusão offline não deve permitir que o favorito reapareça', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);

  estado.cloud = [{
    user_id: estado.user.id,
    id: local.id,
    book_index: local.bookIndex,
    book_name: local.bookName,
    chapter_index: local.chapterIndex,
    verse_index: local.verseIndex,
    reference: local.reference,
    text: local.text,
    favorite: local.favorite,
    note: local.note,
    created_at: local.createdAt,
    updated_at: local.updatedAt,
  }];

  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  globalThis.navigator.onLine = true;
  await repo.syncWithCloud(estado.user);

  assert.equal(
    repo.getAll().some(item => item.id === local.id),
    false,
    'O favorito excluído offline não deve reaparecer'
  );
});

test('falha no upsert deve ser informada como sincronização malsucedida', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);

  estado.cloud = [{
    user_id: estado.user.id,
    id: local.id,
    book_index: local.bookIndex,
    book_name: local.bookName,
    chapter_index: local.chapterIndex,
    verse_index: local.verseIndex,
    reference: local.reference,
    text: local.text,
    favorite: local.favorite,
    note: local.note,
    created_at: '2026-11-29T18:00:00.000Z',
    updated_at: '2026-11-29T18:00:00.000Z',
  }];

  estado.erroUpsert = true;

  const { favoritesRepository: repo } = await carregarRepositorio();

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, false);
  assert.equal(resultado.reason, 'falha_ao_atualizar_nuvem');
});


function linhaNuvem(item, userId = estado.user.id) {
  return {
    user_id: userId,
    id: item.id,
    book_index: item.bookIndex,
    book_name: item.bookName,
    chapter_index: item.chapterIndex,
    verse_index: item.verseIndex,
    reference: item.reference,
    text: item.text,
    favorite: item.favorite,
    note: item.note,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  };
}

test('fila mantém exclusão quando Supabase falha', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  estado.cloud = [linhaNuvem(local)];

  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  const chaveFila = `biblia:favorites:pending-deletes:${estado.user.id}`;
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [local.id]
  );

  globalThis.navigator.onLine = true;
  estado.erroDelete = true;

  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, false);
  assert.equal(resultado.reason, 'falha_ao_excluir_nuvem');
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [local.id],
    'A exclusão deve continuar pendente após falha remota'
  );
  assert.equal(estado.cloud.some(row => row.id === local.id), true);
  assert.equal(repo.getAll().some(item => item.id === local.id), false);
});

test('fila indisponível bloqueia exclusão local', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);

  const chaveFila = `biblia:favorites:pending-deletes:${estado.user.id}`;
  estado.indisponiveis.add(chaveFila);

  const { favoritesRepository: repo } = await carregarRepositorio();

  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    null
  );

  assert.equal(
    repo.getAll().some(item => item.id === local.id),
    true,
    'O registro local deve permanecer quando não for possível persistir a fila'
  );
});

test('fila de exclusão é isolada por conta', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  estado.cloud = [linhaNuvem(local)];

  const usuarioA = { id: estado.user.id };
  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  const chaveFilaA = `biblia:favorites:pending-deletes:${usuarioA.id}`;
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFilaA)).data,
    [local.id]
  );

  const usuarioB = { id: 'outra-conta-teste' };
  estado.user = usuarioB;
  globalThis.navigator.onLine = true;

  const resultado = await repo.syncWithCloud(usuarioB, true);

  assert.equal(resultado.synchronized, true);
  assert.equal(estado.cloud.some(row => row.user_id === usuarioA.id), true);
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFilaA)).data,
    [local.id],
    'A fila da conta A não deve ser processada pela conta B'
  );
});


test('exclusão pendente é concluída quando a conexão retorna', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  estado.cloud = [linhaNuvem(local)];

  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  const chaveFila = `biblia:favorites:pending-deletes:${estado.user.id}`;
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [local.id]
  );

  globalThis.navigator.onLine = true;
  const resultado = await repo.syncWithCloud(estado.user, true);

  assert.equal(resultado.synchronized, true);
  assert.equal(estado.cloud.some(row => row.id === local.id), false);
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [],
    'A fila deve ser esvaziada após a exclusão remota confirmada'
  );
  assert.equal(repo.getAll().some(item => item.id === local.id), false);
});

test('recriar favorito cancela exclusão pendente antes do upsert', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  estado.cloud = [linhaNuvem(local)];

  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  const chaveFila = `biblia:favorites:pending-deletes:${estado.user.id}`;
  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [local.id]
  );

  globalThis.navigator.onLine = true;
  assert.equal(repo.toggleFavorite(info), true);

  await Promise.resolve();

  assert.deepEqual(
    JSON.parse(estado.store.get(chaveFila)).data,
    [],
    'A recriação deve cancelar a exclusão pendente'
  );
  assert.equal(
    estado.upserts.some(entry => entry.payload.id === local.id),
    true,
    'O favorito recriado deve ser enviado ao Supabase'
  );
  assert.equal(repo.getAll().some(item => item.id === local.id), true);
});


test('sincronização concorrente não apaga favorito recriado', async () => {
  limpar();

  const local = itemValido();
  gravarLocal([local]);
  estado.cloud = [linhaNuvem(local)];

  const { favoritesRepository: repo } = await carregarRepositorio();

  globalThis.navigator.onLine = false;
  assert.equal(
    repo.removeFavorite(local.bookIndex, local.chapterIndex, local.verseIndex),
    true
  );

  let liberarExclusao;
  estado.deleteGate = new Promise(resolve => {
    liberarExclusao = resolve;
  });

  globalThis.navigator.onLine = true;
  const sincronizacao = repo.syncWithCloud(estado.user, true);

  await Promise.resolve();
  assert.equal(estado.deletes.length, 1, 'A exclusão remota deve estar aguardando');

  assert.equal(repo.toggleFavorite(info), true);
  await Promise.resolve();

  assert.equal(estado.upserts.length, 1, 'A recriação deve iniciar um upsert');

  liberarExclusao();
  const resultado = await sincronizacao;

  assert.equal(resultado.synchronized, true);
  assert.equal(
    repo.getAll().some(item => item.id === local.id),
    true,
    'A sincronização antiga não pode apagar o favorito recriado'
  );
});


test('estados detalhados contam favoritos e anotações corretamente', async () => {
  limpar();

  gravarLocal([
    itemValido(),
    itemValido({
      favorite: false,
      note: 'Anotação independente',
      updatedAt: '2026-11-29T21:00:00.000Z',
    }),
  ]);

  const { favoritesRepository: repo } = await carregarRepositorio();

  const todos = repo.getAllState();
  const favoritos = repo.getFavoritesState();
  const anotacoes = repo.getNotesState();

  assert.equal(todos.ok, true);
  assert.equal(todos.items.length, 2);
  assert.equal(favoritos.ok, true);
  assert.equal(favoritos.items.length, 1);
  assert.equal(anotacoes.ok, true);
  assert.equal(anotacoes.items.length, 1);
  assert.equal(anotacoes.items[0].note, 'Anotação independente');
});

test('estado detalhado protege dados corrompidos', async () => {
  limpar();
  const original = '{json-corrompido';
  estado.store.set(chave(), original);

  const { favoritesRepository: repo } = await carregarRepositorio();

  for (const resultado of [
    repo.getAllState(),
    repo.getFavoritesState(),
    repo.getNotesState(),
  ]) {
    assert.equal(resultado.ok, false);
    assert.deepEqual(resultado.items, []);
    assert.ok(resultado.motivo);
  }

  assert.equal(estado.store.get(chave()), original);
});

test('estado detalhado sinaliza registros inválidos', async () => {
  limpar();

  const invalido = { id: 'registro-incompleto', favorite: true };
  gravarLocal([itemValido(), invalido]);

  const { favoritesRepository: repo } = await carregarRepositorio();

  const todos = repo.getAllState();
  const favoritos = repo.getFavoritesState();
  const anotacoes = repo.getNotesState();

  assert.equal(todos.ok, false);
  assert.equal(favoritos.ok, false);
  assert.equal(anotacoes.ok, false);

  assert.equal(todos.items.length, 1);
  assert.equal(favoritos.items.length, 1);
  assert.ok(todos.motivo);
  assert.ok(favoritos.motivo);
  assert.ok(anotacoes.motivo);
});

test('estado detalhado protege armazenamento indisponível', async () => {
  limpar();
  estado.indisponiveis.add(chave());

  const { favoritesRepository: repo } = await carregarRepositorio();

  assert.equal(repo.getAllState().ok, false);
  assert.equal(repo.getFavoritesState().ok, false);
  assert.equal(repo.getNotesState().ok, false);
});
