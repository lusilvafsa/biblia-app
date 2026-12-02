import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const caminho = 'www/js/utils/dailyNotification.js';
const fonte = fs.readFileSync(caminho, 'utf8');

const estado = {
  dados: new Map(),
  lidoHoje: null,
  chamadasStats: 0,
  cancelamentos: [],
  agendamentos: [],
  permissao: 'granted',
  permissaoSolicitada: false,
};

globalThis.__dailyNotificationTest = estado;
globalThis.document = {
  visibilityState: 'visible',
  addEventListener() {},
  removeEventListener() {},
};

function dataURL(source) {
  return `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
}

const storageURL = dataURL(`
const estado = globalThis.__dailyNotificationTest;
export const STORAGE_KEYS = { dailyNotification: 'daily-notification' };
export function getItem(key, fallback = null) {
  return estado.dados.has(key) ? estado.dados.get(key) : fallback;
}
export function setItem(key, value) {
  estado.dados.set(key, value);
  return true;
}
`);

const statsURL = dataURL(`
const estado = globalThis.__dailyNotificationTest;
export const statsRepository = {
  hasReadToday() {
    estado.chamadasStats++;
    return estado.lidoHoje;
  }
};
`);

const verseURL = dataURL(`
export function verseForDate(date) {
  return { ref: 'João 1:1', text: 'No princípio era o Verbo.' };
}
export function refShort(ref) {
  return ref;
}
`);

let plugin;

const capacitor = {
  isNativePlatform: () => true,
  Plugins: {
    get LocalNotifications() {
      return plugin;
    },
  },
};

globalThis.window = {
  Capacitor: capacitor,
  addEventListener() {},
};

const ajustado = fonte
  .replace("from './storage.js'", `from ${JSON.stringify(storageURL)}`)
  .replace("from '../data-access/statsRepository.js'", `from ${JSON.stringify(statsURL)}`)
  .replace("from './verseOfDay.js'", `from ${JSON.stringify(verseURL)}`);

assert.notEqual(ajustado, fonte, 'As importações dos módulos não foram substituídas.');

const modulo = await import(dataURL(ajustado));

function criarPlugin() {
  return {
    async cancel(args) {
      estado.cancelamentos.push(args);
      return {};
    },
    async checkPermissions() {
      return { display: estado.permissao };
    },
    async requestPermissions() {
      estado.permissaoSolicitada = true;
      return { display: estado.permissao };
    },
    async checkExactNotificationSetting() {
      return { exact_alarm: 'granted' };
    },
    async schedule(args) {
      estado.agendamentos.push(args);
      return {};
    },
    async getPending() {
      return { notifications: [] };
    },
  };
}

function limpar() {
  estado.dados.clear();
  estado.lidoHoje = null;
  estado.chamadasStats = 0;
  estado.cancelamentos = [];
  estado.agendamentos = [];
  estado.permissao = 'granted';
  estado.permissaoSolicitada = false;
  plugin = criarPlugin();
}

test('estatísticas indisponíveis preservam a fila existente', async () => {
  limpar();

  const resultado = await modulo.applyDailyNotification({ enabled: true });

  assert.equal(resultado, false);
  assert.equal(estado.chamadasStats, 1);
  assert.equal(estado.cancelamentos.length, 0);
  assert.equal(estado.agendamentos.length, 0);
  assert.equal(modulo.getDailyNotificationStatus().motivo, 'estatisticas-indisponiveis');
  assert.equal(estado.dados.has('daily-notification'), false);
});

test('notificações desativadas cancelam a fila sem consultar estatísticas', async () => {
  limpar();

  const resultado = await modulo.applyDailyNotification({ enabled: false });

  assert.equal(resultado, true);
  assert.equal(estado.chamadasStats, 0);
  assert.equal(estado.cancelamentos.length, 1);
  assert.equal(estado.agendamentos.length, 0);
  assert.equal(modulo.getDailyNotificationStatus().desligado, true);
});

test('leitura já realizada hoje não agenda lembrete para hoje', async () => {
  limpar();
  estado.lidoHoje = true;

  const resultado = await modulo.applyDailyNotification({ enabled: true });

  assert.equal(resultado, true);
  assert.equal(estado.cancelamentos.length, 1);
  assert.equal(estado.agendamentos.length, 1);

  const notificacoes = estado.agendamentos[0].notifications;
  assert.equal(notificacoes.length, 29);
  assert.equal(notificacoes.some((n) => n.id === 2000), false);
  assert.equal(modulo.getDailyNotificationStatus().lidoHoje, true);
});

test('leitura ainda não realizada permite montar a fila de lembretes', async () => {
  limpar();
  estado.lidoHoje = false;

  const resultado = await modulo.applyDailyNotification({ enabled: true });

  assert.equal(resultado, true);
  assert.equal(estado.chamadasStats, 1);
  assert.equal(estado.cancelamentos.length, 1);
  assert.equal(estado.agendamentos.length, 1);
  assert.ok(estado.agendamentos[0].notifications.length >= 29);
  assert.equal(modulo.getDailyNotificationStatus().lidoHoje, false);
  assert.equal(estado.dados.get('daily-notification'), true);
});

test('permissão negada não cancela a fila anterior', async () => {
  limpar();
  estado.lidoHoje = false;
  estado.permissao = 'denied';

  const resultado = await modulo.applyDailyNotification({ enabled: true });

  assert.equal(resultado, false);
  assert.equal(estado.permissaoSolicitada, true);
  assert.equal(estado.cancelamentos.length, 0);
  assert.equal(estado.agendamentos.length, 0);
  assert.equal(modulo.getDailyNotificationStatus().ok, false);
});
