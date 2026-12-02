// Lembrete diário, agendado apenas dentro do app instalado (Android).
// No navegador (GitHub Pages) isso não faz nada — não existe suporte a
// notificações locais agendadas fora de um app nativo.
//
// Em vez de um alarme que se repete todo dia, o app agenda uma fila com os
// próximos dias e a refaz quando você abre o app, lê algo ou muda o horário.
// Assim o lembrete de hoje some quando você já leu.
import { getItem, setItem, STORAGE_KEYS } from './storage.js';
import { statsRepository } from '../data-access/statsRepository.js';
import { verseForDate, refShort } from './verseOfDay.js';

const NOTIFICATION_ID_ANTIGO = 1001; // alarme repetido das versões anteriores
const ID_BASE = 2000;
const DIAS_NA_FILA = 30;
const HORA_PADRAO = 8;
const CONFIG_KEY = 'biblia:daily-notification-config';
const STATUS_KEY = 'biblia:daily-notification-status';
const TITULO = '📖 Bíblia de Estudo LS';
const CORPO = 'Seu momento com a Palavra te espera hoje. Toque para continuar sua leitura.';

function plugin() {
  const capacitor = typeof window !== 'undefined' ? window.Capacitor : null;
  const nativo = !!(
    capacitor &&
    typeof capacitor.isNativePlatform === 'function' &&
    capacitor.isNativePlatform()
  );
  return nativo ? capacitor?.Plugins?.LocalNotifications || null : null;
}

export function getDailyNotificationConfig() {
  return { enabled: true, hour: HORA_PADRAO, minute: 0, ...getItem(CONFIG_KEY, {}) };
}

let emAndamento = false;
let pendente = false;
let ultimaExecucao = 0;

async function reagendarLembretes() {
  const ln = plugin();
  if (!ln) return false;
  if (emAndamento) {
    pendente = true;
    return true;
  }
  emAndamento = true;
  try {
    const config = getDailyNotificationConfig();
    const ids = [NOTIFICATION_ID_ANTIGO];
    for (let i = 0; i < DIAS_NA_FILA; i++) ids.push(ID_BASE + i);

    if (!config.enabled) {
      await ln.cancel({ notifications: ids.map((id) => ({ id })) });
      registrarStatus({ ok: true, desligado: true, agendados: 0 });
      return true;
    }

    const lidoHoje = statsRepository.hasReadToday();
    if (typeof lidoHoje !== 'boolean') {
      registrarStatus({
        ok: false,
        motivo: 'estatisticas-indisponiveis',
        lidoHoje: null,
      });
      return false;
    }

    let permissao = await ln.checkPermissions();
    if (permissao.display !== 'granted') {
      permissao = await ln.requestPermissions();
      if (permissao.display !== 'granted') {
        registrarStatus({ ok: false, motivo: 'permissão de notificações negada' });
        return false;
      }
    }

    await ln.cancel({ notifications: ids.map((id) => ({ id })) });

    let exato = false;
    try {
      if (typeof ln.checkExactNotificationSetting === 'function') {
        const st = await ln.checkExactNotificationSetting();
        exato = !!st && st.exact_alarm === 'granted';
      }
    } catch (_e) {
      /* sem informação: segue com alarme aproximado */
    }

    const agora = new Date();
    const fila = [];
    for (let i = 0; i < DIAS_NA_FILA; i++) {
      const quando = new Date(
        agora.getFullYear(), agora.getMonth(), agora.getDate() + i,
        config.hour, config.minute, 0, 0,
      );
      if (i === 0 && (lidoHoje || quando.getTime() <= agora.getTime() + 30000)) continue;
      const v = verseForDate(quando);
      fila.push({
        id: ID_BASE + i,
        title: '📖 ' + refShort(v.ref),
        body: v.text,
        largeBody: v.text,
        isExactNotification: exato,
        schedule: { at: quando, allowWhileIdle: true },
      });
    }

    let resultado = null;
    if (fila.length > 0) resultado = await ln.schedule({ notifications: fila });
    registrarStatus({
      ok: true,
      agendados: fila.length,
      primeiro: fila.length ? new Date(fila[0].schedule.at).toISOString() : null,
      aviso: (resultado && resultado.warning && (resultado.warning.message || resultado.warning.code)) || null,
      lidoHoje: lidoHoje,
      exato: exato,
    });
    setItem(STORAGE_KEYS.dailyNotification, true);
    return true;
  } catch (err) {
    console.warn('[dailyNotification] não foi possível agendar:', err);
    registrarStatus({ ok: false, erro: String((err && err.message) || err) });
    return false;
  } finally {
    emAndamento = false;
    ultimaExecucao = Date.now();
    if (pendente) {
      pendente = false;
      reagendarLembretes();
    }
  }
}

export async function initDailyNotification() {
  await reagendarLembretes();
  setTimeout(sugerirAlarmesPrecisos, 8000);
}

async function sugerirAlarmesPrecisos() {
  try {
    if (!plugin()) return;
    if (!getDailyNotificationConfig().enabled) return;
    if (getItem('biblia:alarme-preciso-perguntado', false)) return;
    const ok = await alarmesPrecisosPermitidos();
    if (ok !== false) return;
    setItem('biblia:alarme-preciso-perguntado', true);
    const quer = window.confirm('Para o lembrete diário chegar na hora certa, mesmo com o app fechado, o Android precisa da sua autorização em "Alarmes e lembretes". Deseja abrir essa tela agora?');
    if (!quer) return;
    await pedirAlarmesPrecisos();
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') {
        document.removeEventListener('visibilitychange', aoVoltar);
        reagendarLembretes();
      }
    };
    document.addEventListener('visibilitychange', aoVoltar);
  } catch (_e) {
    /* ignora */
  }
}

export async function applyDailyNotification(partial) {
  const config = { ...getDailyNotificationConfig(), ...partial };
  setItem(CONFIG_KEY, config);
  return await reagendarLembretes();
}

if (typeof window !== 'undefined') {
  window.addEventListener('biblia:leitura-do-dia', () => {
    reagendarLembretes();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - ultimaExecucao > 60000) {
      reagendarLembretes();
    }
  });
}

function registrarStatus(dados) {
  try {
    setItem(STATUS_KEY, { quando: new Date().toISOString(), ...dados });
  } catch (_e) {
    /* ignora */
  }
}

export function getDailyNotificationStatus() {
  return getItem(STATUS_KEY, null);
}

export async function listarAgendados() {
  const ln = plugin();
  if (!ln) return null;
  const r = await ln.getPending();
  return Array.isArray(r && r.notifications) ? r.notifications : [];
}

export async function testarLembreteAgora(exato = false) {
  const ln = plugin();
  if (!ln) return { ok: false, motivo: 'só funciona no app instalado' };
  let p = await ln.checkPermissions();
  if (p.display !== 'granted') p = await ln.requestPermissions();
  if (p.display !== 'granted') return { ok: false, motivo: 'a permissão de notificações está negada' };
  await ln.schedule({
    notifications: [
      {
        id: exato ? 1998 : 1999,
        title: exato ? '🔔 Teste do lembrete (preciso)' : '🔔 Teste do lembrete (aproximado)',
        body: 'Se você está vendo isto, as notificações agendadas do app funcionam.',
        isExactNotification: !!exato,
        schedule: { at: new Date(Date.now() + 60000), allowWhileIdle: true },
      },
    ],
  });
  return { ok: true };
}

export async function alarmesPrecisosPermitidos() {
  const ln = plugin();
  if (!ln || typeof ln.checkExactNotificationSetting !== 'function') return null;
  try {
    const st = await ln.checkExactNotificationSetting();
    return !!st && st.exact_alarm === 'granted';
  } catch (_e) {
    return null;
  }
}

export async function pedirAlarmesPrecisos() {
  const ln = plugin();
  if (!ln || typeof ln.changeExactNotificationSetting !== 'function') return false;
  try {
    await ln.changeExactNotificationSetting();
    return true;
  } catch (_e) {
    return false;
  }
}
