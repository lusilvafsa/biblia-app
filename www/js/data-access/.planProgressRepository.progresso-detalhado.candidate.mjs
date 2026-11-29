// Progresso dos planos de leitura. Funciona sem login (salvo só no
// aparelho); quando o usuário entra na conta, sincroniza com o Supabase e
// mescla com o que já existia na nuvem.
import { setItem, getItemStatus, STORAGE_KEYS } from '../utils/storage.js';
import { supabase } from '../supabaseClient.js';
import { usuarioAtual } from '../supabaseAuth.js';
import { getReadingPlan } from '../../data/readingPlans.js';

function getUser() {
  return usuarioAtual();
}

function getStorageKey(user = getUser()) {
  return user
    ? `${STORAGE_KEYS.readingPlans}:${user.id}`
    : STORAGE_KEYS.readingPlans;
}

function getScopedStorageKey(baseKey, user = getUser()) {
  return user ? `${baseKey}:${user.id}` : baseKey;
}

function objetoValido(valor) {
  return !!valor && typeof valor === 'object' && !Array.isArray(valor) &&
    Object.getPrototypeOf(valor) === Object.prototype;
}

function mapaValido(valor) {
  if (!objetoValido(valor)) return false;
  return Object.entries(valor).every(([planId, info]) => {
    if (['__proto__', 'constructor', 'prototype'].includes(planId)) return false;
    const plano = getReadingPlan(planId);
    if (!plano || !Array.isArray(plano.dias) || !objetoValido(info) ||
        !Array.isArray(info.diasConcluidos)) return false;
    const diasValidos = new Set(plano.dias.map((dia) => dia.dia));
    return info.diasConcluidos.every((dia) =>
      Number.isInteger(dia) && diasValidos.has(dia)
    ) && new Set(info.diasConcluidos).size === info.diasConcluidos.length;
  });
}

function readAllStatus(user = getUser()) {
  const estado = getItemStatus(getStorageKey(user));
  if (estado.status === 'missing') return { ok: true, data: {}, snapshot: estado };
  if (estado.status !== 'ok' || !mapaValido(estado.value)) {
    return { ok: false, data: {}, snapshot: estado, reason: estado.status };
  }
  return { ok: true, data: estado.value, snapshot: estado };
}

function readAll(user = getUser()) {
  const estado = readAllStatus(user);
  return estado.ok ? estado.data : {};
}

function writeAll(data, user = getUser(), snapshot = null) {
  if (!mapaValido(data)) return false;
  const chave = getStorageKey(user);
  const atual = getItemStatus(chave);
  if (atual.status === 'corrupt' || atual.status === 'unavailable') return false;
  if (snapshot && (atual.status !== snapshot.status || atual.raw !== snapshot.raw)) return false;
  return setItem(chave, data) === true;
}

function readAux(key) {
  const estado = getItemStatus(key);
  if (estado.status === 'missing') return { ok: true, value: null, snapshot: estado };
  if (estado.status !== 'ok') return { ok: false, value: null, snapshot: estado };
  return { ok: true, value: estado.value, snapshot: estado };
}

function writeAux(key, value, snapshot) {
  const atual = getItemStatus(key);
  if (atual.status === 'corrupt' || atual.status === 'unavailable') return false;
  if (snapshot && (atual.status !== snapshot.status || atual.raw !== snapshot.raw)) return false;
  return setItem(key, value) === true;
}

function marcarDiaConcluido(planId, dia, user = getUser()) {
  const plano = getReadingPlan(planId);
  if (!plano || !plano.dias.some((item) => item.dia === dia)) return false;
  const estado = readAllStatus(user);
  if (!estado.ok) return false;
  const atuais = estado.data[planId]?.diasConcluidos || [];
  if (atuais.includes(dia)) return true;
  const atualizados = [...atuais, dia].sort((a, b) => a - b);
  const all = { ...estado.data, [planId]: { diasConcluidos: atualizados } };
  if (!writeAll(all, user, estado.snapshot)) return false;
  syncPlan(planId, atualizados, user);
  return true;
}

function syncPlan(planId, diasConcluidos, user = getUser()) {
  if (!user) return;

  void supabase
    .from('user_plan_progress')
    .upsert(
      {
        user_id: user.id,
        plan_id: planId,
        dias_concluidos: diasConcluidos,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,plan_id' }
    )
    .then(({ error }) => {
      if (error) console.error('[Supabase] Erro ao enviar progresso do plano:', error);
    });
}

export const planProgressRepository = {
  async syncWithCloud(user = getUser(), detalhado = false) {
    if (!user) return {};

    const estadoLocal = readAllStatus(user);
    if (!estadoLocal.ok) {
      console.warn('[Planos] Sincronização suspensa: armazenamento local protegido.');
      return detalhado
        ? { dados: {}, sincronizado: false, motivo: 'armazenamento-protegido' }
        : {};
    }
    const local = estadoLocal.data;

    try {
      const { data, error } = await supabase
        .from('user_plan_progress')
        .select('plan_id, dias_concluidos')
        .eq('user_id', user.id);

      if (error) throw error;

      const merged = { ...local };
      let registrosRemotosInvalidos = 0;
      (data || []).forEach((row) => {
        const plano = row && typeof row.plan_id === 'string' ? getReadingPlan(row.plan_id) : null;
        const dias = row && row.dias_concluidos;
        if (!objetoValido(row) || !plano || !Array.isArray(plano.dias) ||
            !Array.isArray(dias)) {
          registrosRemotosInvalidos++;
          return;
        }
        const diasValidos = new Set(plano.dias.map((dia) => dia.dia));
        if (!dias.every((dia) => Number.isInteger(dia) && diasValidos.has(dia))) {
          registrosRemotosInvalidos++;
          return;
        }
        const atuais = merged[row.plan_id]?.diasConcluidos || [];
        const uniao = new Set([...atuais, ...dias]);
        merged[row.plan_id] = { diasConcluidos: Array.from(uniao).sort((a, b) => a - b) };
      });
      if (registrosRemotosInvalidos) {
        console.warn(`[Planos] ${registrosRemotosInvalidos} registro(s) remoto(s) inválido(s) foram ignorados.`);
      }

      // Grava no espaço da conta capturada, mesmo se a sessão mudar.
      if (!writeAll(merged, user, estadoLocal.snapshot)) {
        console.warn('[Planos] Sincronização suspensa: falha ao gravar localmente.');
        return detalhado
          ? { dados: local, sincronizado: false, motivo: 'falha-gravacao-local' }
          : local;
      }

      const rows = Object.entries(merged).map(([planId, info]) => ({
        user_id: user.id,
        plan_id: planId,
        dias_concluidos: info.diasConcluidos || [],
        updated_at: new Date().toISOString(),
      }));

      if (rows.length > 0) {
        const { error: upsertError } = await supabase
          .from('user_plan_progress')
          .upsert(rows, { onConflict: 'user_id,plan_id' });

        if (upsertError) throw upsertError;
      }

      return detalhado ? { dados: merged, sincronizado: true } : merged;
    } catch (e) {
      console.error('[Supabase] Erro ao sincronizar progresso dos planos:', e);
      const dados = readAll(user);
      return detalhado
        ? { dados, sincronizado: false, motivo: 'falha-supabase' }
        : dados;
    }
  },

  markStarted(planId) {
    const user = getUser();
    if (!getReadingPlan(planId)) return false;
    const key = getScopedStorageKey('biblia:plans-started', user);
    const estado = readAux(key);
    if (!estado.ok) return false;
    const lista = estado.value === null ? [] : estado.value;
    if (!Array.isArray(lista) || !lista.every((id) => typeof id === 'string' && !!getReadingPlan(id))) return false;
    if (!lista.includes(planId)) {
      if (!writeAux(key, [...lista, planId], estado.snapshot)) return false;
    }
    return true;
  },

  markChapterRead(bookIndex, chapterIndex) {
    const user = getUser();
    const startedKey = getScopedStorageKey('biblia:plans-started', user);
    const partialKey = getScopedStorageKey('biblia:plans-partial', user);
    const estadoIniciados = readAux(startedKey);
    const estadoParcial = readAux(partialKey);
    if (!estadoIniciados.ok || !estadoParcial.ok) return;
    const iniciados = estadoIniciados.value || [];
    if (!Array.isArray(iniciados) || !iniciados.length ||
        !iniciados.every((id) => typeof id === 'string' && !!getReadingPlan(id))) return;
    const parcial = estadoParcial.value || {};
    if (!objetoValido(parcial)) return;
    const referenciasValidas = Object.entries(parcial).every(([chaveParcial, lidos]) => {
      const separador = chaveParcial.lastIndexOf('#');
      if (separador <= 0 || !Array.isArray(lidos) ||
          !lidos.every((ref) => typeof ref === 'string' && /^(0|[1-9]\d{0,2}):(0|[1-9]\d{0,2})$/.test(ref))) return false;
      const planId = chaveParcial.slice(0, separador);
      const diaNum = Number(chaveParcial.slice(separador + 1));
      const plano = getReadingPlan(planId);
      const dia = plano?.dias?.find((item) => item.dia === diaNum);
      return !!dia && Array.isArray(dia.caps) && iniciados.includes(planId) &&
        lidos.every((ref) => dia.caps.some((cap) => `${cap[0]}:${cap[1]}` === ref));
    });
    if (!referenciasValidas || !Number.isInteger(bookIndex) || bookIndex < 0 ||
        bookIndex > 65 || !Number.isInteger(chapterIndex) || chapterIndex < 0 ||
        chapterIndex > 149) return;
    const chave = bookIndex + ':' + chapterIndex;
    let mudou = false;
    iniciados.forEach((planId) => {
      const plan = getReadingPlan(planId);
      if (!plan) return;
      plan.dias.forEach((dia) => {
        if (!dia.caps || this.isDayDone(planId, dia.dia)) return;
        if (!dia.caps.some((c) => c[0] === bookIndex && c[1] === chapterIndex)) return;
        const k = planId + '#' + dia.dia;
        const lidos = parcial[k] || [];
        if (!lidos.includes(chave)) lidos.push(chave);
        parcial[k] = lidos;
        mudou = true;
        if (dia.caps.every((c) => lidos.includes(c[0] + ':' + c[1]))) {
          // Só remove o progresso parcial depois de confirmar a conclusão local.
          if (marcarDiaConcluido(planId, dia.dia, user)) delete parcial[k];
        }
      });
    });
    if (mudou && !writeAux(partialKey, parcial, estadoParcial.snapshot)) {
      console.warn('[Planos] Não foi possível salvar o progresso parcial de leitura.');
    }
  },

  exportAll() {
    const estado = readAllStatus();
    if (!estado.ok) throw new Error('Não foi possível exportar os planos: armazenamento protegido ou inválido.');
    return { ...estado.data };
  },

  async importPlans(incoming) {
    const user = getUser();
    if (!user) return { ok: false, adicionados: 0, planos: 0, motivo: 'sem-login' };
    if (!objetoValido(incoming)) {
      return { ok: false, adicionados: 0, planos: 0, motivo: 'entrada-invalida' };
    }

    const estado = readAllStatus(user);
    if (!estado.ok) {
      return { ok: false, adicionados: 0, planos: 0, motivo: 'armazenamento-protegido' };
    }

    const all = { ...estado.data };
    let adicionados = 0;
    let planos = 0;
    let descartados = 0;
    for (const [planId, valor] of Object.entries(incoming)) {
      const plano = getReadingPlan(planId);
      if (!plano || !objetoValido(valor) || !Array.isArray(valor.diasConcluidos)) {
        descartados++;
        continue;
      }
      const diasValidos = new Set(plano.dias.map((dia) => dia.dia));
      if (!valor.diasConcluidos.every((dia) => Number.isInteger(dia) && diasValidos.has(dia))) {
        descartados++;
        continue;
      }
      const atuais = all[planId]?.diasConcluidos || [];
      const uniao = [...new Set([...atuais, ...valor.diasConcluidos])].sort((a, b) => a - b);
      const novos = uniao.length - atuais.length;
      if (novos > 0) {
        all[planId] = { diasConcluidos: uniao };
        adicionados += novos;
        planos++;
      }
    }

    if (!writeAll(all, user, estado.snapshot)) {
      return { ok: false, adicionados: 0, planos: 0, motivo: 'falha-gravacao-local' };
    }
    const sincronizacao = await this.syncWithCloud(user, true);
    return {
      ok: true,
      adicionados,
      planos,
      sincronizacao: sincronizacao.sincronizado ? 'ok' : 'pendente',
      descartados,
    };
  },

  getDoneDaysState(planId) {
    const plano = getReadingPlan(planId);
    if (!plano || !Array.isArray(plano.dias)) {
      return { ok: false, dias: [], motivo: 'plano-invalido' };
    }

    const estado = readAllStatus();
    if (!estado.ok) {
      return {
        ok: false,
        dias: [],
        motivo: estado.reason || 'armazenamento-protegido',
      };
    }

    return {
      ok: true,
      dias: [...(estado.data[planId]?.diasConcluidos || [])],
    };
  },

  getDoneDays(planId) {
    const estado = this.getDoneDaysState(planId);
    return estado.ok ? estado.dias : [];
  },

  isDayDone(planId, dia) {
    return this.getDoneDays(planId).includes(dia);
  },

  toggleDayDetailed(planId, dia) {
    const user = getUser();
    const plano = getReadingPlan(planId);

    if (!plano || !plano.dias.some((item) => item.dia === dia)) {
      return { ok: false, concluido: null, motivo: 'dia-invalido' };
    }

    const estado = readAllStatus(user);
    if (!estado.ok) {
      return {
        ok: false,
        concluido: null,
        motivo: estado.reason || 'armazenamento-protegido',
      };
    }

    const all = { ...estado.data };
    const current = all[planId]?.diasConcluidos || [];
    const isDone = current.includes(dia);
    const updated = isDone
      ? current.filter((d) => d !== dia)
      : [...current, dia];

    all[planId] = { diasConcluidos: updated };

    if (!writeAll(all, user, estado.snapshot)) {
      return { ok: false, concluido: null, motivo: 'falha-gravacao' };
    }

    syncPlan(planId, updated, user);
    return { ok: true, concluido: !isDone };
  },

  toggleDay(planId, dia) {
    const resultado = this.toggleDayDetailed(planId, dia);
    return resultado.ok ? resultado.concluido : false;
  },
};
