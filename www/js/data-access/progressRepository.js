import {
  getItemStatus,
  setItem,
  STORAGE_KEYS
} from '../utils/storage.js';

import { supabase } from '../supabaseClient.js';
import { usuarioAtual } from '../supabaseAuth.js';

const DEFAULT_PROGRESS = { book: 0, chapter: 0, verse: 0 };

function getUser() {
  return usuarioAtual();
}

function getStorageKey(user = getUser()) {
  return user
    ? `${STORAGE_KEYS.bibleProgress}:${user.id}`
    : STORAGE_KEYS.bibleProgress;
}

function validProgress(value) {
  return value &&
    Number.isInteger(value.book) && value.book >= 0 &&
    Number.isInteger(value.chapter) && value.chapter >= 0 &&
    Number.isInteger(value.verse ?? 0) && (value.verse ?? 0) >= 0;
}

function normalizeProgress(value) {
  if (!validProgress(value)) return { ...DEFAULT_PROGRESS };

  return {
    book: value.book,
    chapter: value.chapter,
    verse: value.verse ?? 0
  };
}

function hasProgress(progress) {
  return progress.book !== 0 ||
    progress.chapter !== 0 ||
    progress.verse !== 0;
}

function readProgressState(user = getUser()) {
  const item = getItemStatus(getStorageKey(user));

  if (item.status === 'missing') {
    return {
      status: 'missing',
      progress: { ...DEFAULT_PROGRESS },
      updatedAt: null,
      raw: null
    };
  }

  if (item.status !== 'ok') {
    return {
      status: item.status,
      progress: null,
      updatedAt: null,
      raw: item.raw
    };
  }

  if (!validProgress(item.value)) {
    return {
      status: 'invalid',
      progress: null,
      updatedAt: null,
      raw: item.raw
    };
  }

  const updatedAt = item.value.updatedAt ?? null;

  if (
    updatedAt !== null &&
    (typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt)))
  ) {
    return {
      status: 'invalid',
      progress: null,
      updatedAt: null,
      raw: item.raw
    };
  }

  return {
    status: 'ok',
    progress: normalizeProgress(item.value),
    updatedAt,
    raw: item.raw
  };
}

function sameSnapshot(a, b) {
  return a.status === b.status && a.raw === b.raw;
}

function writeLocalProgress(progress, user, snapshot, updatedAt) {
  const current = readProgressState(user);

  if (!sameSnapshot(snapshot, current)) {
    console.warn('[Progress] Gravação cancelada: dados locais foram alterados.');
    return false;
  }

  const saved = setItem(getStorageKey(user), {
    ...normalizeProgress(progress),
    updatedAt
  });

  if (!saved) {
    console.error('[Progress] Falha ao gravar progresso local.');
    return false;
  }

  const confirmed = readProgressState(user);

  return confirmed.status === 'ok' &&
    confirmed.updatedAt === updatedAt &&
    confirmed.progress.book === progress.book &&
    confirmed.progress.chapter === progress.chapter &&
    confirmed.progress.verse === progress.verse;
}

async function saveCloudProgress(progress, user, updatedAt = new Date().toISOString()) {
  if (!user) return false;

  try {
    const { error } = await supabase
      .from('reading_progress')
      .upsert({
        user_id: user.id,
        book: progress.book,
        chapter: progress.chapter,
        verse: progress.verse,
        bible_version: 'ARC',
        updated_at: updatedAt
      }, { onConflict: 'user_id' });

    if (error) throw error;

    console.log('[Supabase Progress] Progresso salvo:', user.id, progress);
    return true;
  } catch (error) {
    console.error('[Supabase Progress] Erro ao salvar progresso:', error);
    return false;
  }
}

// Serializa gravações na nuvem, separadamente para cada usuário.
const cloudSaveQueues = new Map();

function enqueueCloudProgress(progress, user, updatedAt) {
  if (!user) return Promise.resolve(false);

  const key = String(user.id);
  const previous = cloudSaveQueues.get(key) ?? Promise.resolve();

  const pending = previous
    .catch(() => false)
    .then(() => saveCloudProgress(progress, user, updatedAt));

  cloudSaveQueues.set(key, pending);

  pending.then(
    () => {
      if (cloudSaveQueues.get(key) === pending) {
        cloudSaveQueues.delete(key);
      }
    },
    () => {
      if (cloudSaveQueues.get(key) === pending) {
        cloudSaveQueues.delete(key);
      }
    }
  );

  return pending;
}

async function waitForCloudSaves(user) {
  if (!user) return;
  const pending = cloudSaveQueues.get(String(user.id));
  if (pending) await pending;
}

async function loadCloudProgress(user) {
  const { data, error } = await supabase
    .from('reading_progress')
    .select('book, chapter, verse, bible_version, updated_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  if (
    !validProgress(data) ||
    typeof data.updated_at !== 'string' ||
    !Number.isFinite(Date.parse(data.updated_at))
  ) {
    throw new Error('Registro de progresso remoto inválido ou sem data confiável.');
  }

  return {
    progress: normalizeProgress(data),
    updatedAt: data.updated_at
  };
}

function detailedResult(progress, synchronized, reason = null) {
  return { progress, synchronized, reason };
}

export const LocalStorageProgressRepository = {
  async getProgress() {
    const state = readProgressState();
    return state.progress ?? { ...DEFAULT_PROGRESS };
  },

  async getProgressState() {
    const state = readProgressState();

    return {
      status: state.status,
      progress: state.progress
        ? { ...state.progress }
        : null,
      updatedAt: state.updatedAt
    };
  },

  async saveProgress(progress) {
    const user = getUser();
    const snapshot = readProgressState(user);

    if (!['missing', 'ok'].includes(snapshot.status)) {
      console.error('[Progress] Gravação bloqueada:', snapshot.status);
      return false;
    }

    const current = snapshot.progress ?? { ...DEFAULT_PROGRESS };

    const proposed = {
      book: typeof progress?.book === 'number' ? progress.book : current.book,
      chapter: typeof progress?.chapter === 'number' ? progress.chapter : current.chapter,
      verse: typeof progress?.verse === 'number' ? progress.verse : current.verse
    };

    if (!validProgress(proposed)) return false;

    const next = normalizeProgress(proposed);

    const updatedAt = new Date().toISOString();

    if (!writeLocalProgress(next, user, snapshot, updatedAt)) {
      return false;
    }

    if (user) {
      void enqueueCloudProgress(next, user, updatedAt);
    }

    return true;
  },

  async syncWithCloud(user = getUser(), detalhado = false) {
    const initial = readProgressState(user);

    const result = (progress, synchronized, reason = null) =>
      detalhado
        ? detailedResult(progress, synchronized, reason)
        : progress;

    if (!['missing', 'ok'].includes(initial.status)) {
      return result(
        initial.progress ?? { ...DEFAULT_PROGRESS },
        false,
        `local_${initial.status}`
      );
    }

    if (!user) {
      return result(initial.progress, true);
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return result(initial.progress, false, 'offline');
    }

    try {
      await waitForCloudSaves(user);
      const cloud = await loadCloudProgress(user);
      const current = readProgressState(user);

      if (!sameSnapshot(initial, current)) {
        return result(
          current.progress ?? { ...DEFAULT_PROGRESS },
          false,
          'local_alterado_durante_sincronizacao'
        );
      }

      if (!cloud) {
        if (hasProgress(initial.progress)) {
          const saved = await enqueueCloudProgress(
            initial.progress,
            user,
            initial.updatedAt ?? new Date().toISOString()
          );

          return result(
            initial.progress,
            saved,
            saved ? null : 'falha_ao_enviar_para_nuvem'
          );
        }

        return result(initial.progress, true);
      }

      const localHasProgress = hasProgress(initial.progress);

      if (localHasProgress && !initial.updatedAt) {
        return result(initial.progress, false, 'conflito_sem_data_local');
      }

      const localTime = initial.updatedAt
        ? Date.parse(initial.updatedAt)
        : -1;

      const cloudTime = Date.parse(cloud.updatedAt);

      if (localHasProgress && localTime > cloudTime) {
        const saved = await enqueueCloudProgress(
          initial.progress,
          user,
          initial.updatedAt
        );

        return result(
          initial.progress,
          saved,
          saved ? null : 'falha_ao_atualizar_nuvem'
        );
      }

      const written = writeLocalProgress(
        cloud.progress,
        user,
        initial,
        cloud.updatedAt
      );

      return result(
        written ? cloud.progress : (readProgressState(user).progress ?? initial.progress),
        written,
        written ? null : 'falha_ao_atualizar_local'
      );
    } catch (error) {
      console.error('[Supabase Progress] Falha na sincronização:', error);

      return result(
        readProgressState(user).progress ?? { ...DEFAULT_PROGRESS },
        false,
        'erro_de_sincronizacao'
      );
    }
  }
};

export const progressRepository = LocalStorageProgressRepository;
