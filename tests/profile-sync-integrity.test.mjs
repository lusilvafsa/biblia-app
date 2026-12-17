import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const caminho = 'www/js/features/profile/profile.js';
const original = fs.readFileSync(caminho, 'utf8');

const inicio = original.indexOf('const sincronizacoesEmAndamento = new Set();');
const fim = original.indexOf('\nobservarUsuario(', inicio);

assert.notEqual(inicio, -1, 'Início da função não encontrado');
assert.notEqual(fim, -1, 'Fim da função não encontrado');

const funcao = original.slice(inicio, fim);

let chamadas;
let notificacoes;
let mocks;
let navigatorOnline = true;

Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true },
  configurable: true,
});

function criarModulo() {
  const codigo = `
    const mocks = globalThis.__profileSyncMocks;
    const toast = mocks.toast;
    const favoritesRepository = mocks.favoritesRepository;
    const progressRepository = mocks.progressRepository;
    const highlightRepository = mocks.highlightRepository;
    const planProgressRepository = mocks.planProgressRepository;

    ${funcao}

    export { sincronizarDadosDaConta };
  `;

  return import(
    'data:text/javascript;base64,' +
    Buffer.from(codigo).toString('base64')
  );
}

function configurar(overrides = {}) {
  chamadas = [];
  notificacoes = [];

  const registrar = (nome, resultado = {}) => async (...args) => {
    chamadas.push({ nome, args });
    if (resultado instanceof Error) throw resultado;
    if (typeof resultado === 'function') return resultado(...args);
    return resultado;
  };

  mocks ??= {
    toast: {},
    favoritesRepository: {},
    progressRepository: {},
    highlightRepository: {},
    planProgressRepository: {},
  };

  Object.assign(mocks.toast, {
    info: (mensagem) => notificacoes.push({ tipo: 'info', mensagem }),
    error: (mensagem) => notificacoes.push({ tipo: 'error', mensagem }),
  });

  const padroes = {
    favoritesRepository: {
      syncWithCloud: registrar('favoritos', []),
    },
    progressRepository: {
      syncWithCloud: registrar('progresso', {
        synchronized: true, reason: null,
      }),
    },
    highlightRepository: {
      syncWithCloud: registrar('grifos', { sincronizado: true }),
    },
    planProgressRepository: {
      syncWithCloud: registrar('planos', { sincronizado: true }),
    },
  };

  for (const nome of Object.keys(padroes)) {
    Object.assign(mocks[nome], padroes[nome], overrides[nome] || {});
  }

  globalThis.__profileSyncMocks = mocks;
}

function nomesChamados() {
  return chamadas.map((item) => item.nome);
}

test('sincronização isolada do perfil', async () => {
  configurar();
  const perfil = await criarModulo();
  const user = { id: 'usuario-teste' };

  // 1. Todos os repositórios são processados.
  configurar();
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);

  // 2. Falha nos favoritos não interrompe os demais.
  configurar({
    favoritesRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'favoritos' });
        throw new Error('falha simulada');
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);
  assert.ok(notificacoes.some((n) => n.tipo === 'error'));

  // 3. Falha no progresso não interrompe grifos e planos.
  configurar({
    progressRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'progresso' });
        throw new Error('falha simulada');
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);

  // 4. Resultado negativo de progresso é comunicado.
  configurar({
    progressRepository: {
      syncWithCloud: async () => ({
        synchronized: false,
        reason: 'conflito_sem_data_local',
      }),
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.ok(notificacoes.some((n) =>
    n.tipo === 'info' && n.mensagem.includes('conflito')
  ));

  // 5. Falha nos grifos não interrompe os planos.
  configurar({
    highlightRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'grifos' });
        throw new Error('falha simulada');
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);

  // 6. Falha nos planos é comunicada.
  configurar({
    planProgressRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'planos' });
        throw new Error('falha simulada');
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);
  assert.ok(notificacoes.some((n) => n.tipo === 'error'));

  // 7. Favoritos protegidos não são declarados sincronizados.
  configurar({
    favoritesRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'favoritos' });
        return null;
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);
  assert.equal(
    notificacoes.some((n) => n.mensagem?.includes('sincronizados')),
    false,
  );

  // 8. O contrato atual dos grifos retorna dados mesclados, não um status.
  configurar({
    highlightRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'grifos' });
        return { '1-2-3': 'yellow' };
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.equal(notificacoes.some((n) => n.mensagem?.includes('grifos sincronizados')), false);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);

  // 9. O contrato atual dos planos também retorna dados, não um status.
  configurar({
    planProgressRepository: {
      syncWithCloud: async () => {
        chamadas.push({ nome: 'planos' });
        return { reading_plan: { diasConcluidos: [1] } };
      },
    },
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.equal(notificacoes.some((n) => n.mensagem?.includes('planos sincronizados')), false);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);

  // 10. Modo offline não inicia chamadas aos repositórios.
  configurar();
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: false },
    configurable: true,
  });
  await perfil.sincronizarDadosDaConta(user);
  assert.equal(chamadas.length, 0);
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: true },
    configurable: true,
  });

  // 11. Usuário inválido não inicia sincronização.

  configurar();
  await perfil.sincronizarDadosDaConta(null);
  assert.equal(chamadas.length, 0);

  // 8. Execução concorrente da mesma conta é bloqueada.
  let liberar;
  configurar({
    favoritesRepository: {
      syncWithCloud: () => {
        chamadas.push({ nome: 'favoritos' });
        return new Promise((resolve) => { liberar = resolve; });
      },
    },
  });

  const primeira = perfil.sincronizarDadosDaConta(user);
  await Promise.resolve();

  await perfil.sincronizarDadosDaConta(user);
  assert.equal(chamadas.length, 1);

  liberar([]);
  await primeira;

  // 9. Após finalizar, a mesma conta pode sincronizar novamente.
  configurar();
  await perfil.sincronizarDadosDaConta(user);
  assert.deepEqual(nomesChamados(), [
    'favoritos', 'progresso', 'grifos', 'planos',
  ]);
});
