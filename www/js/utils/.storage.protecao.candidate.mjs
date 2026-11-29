// Camada única de acesso ao localStorage.
// Nenhuma outra parte do app deve chamar localStorage diretamente:
// isso mantém as chaves centralizadas e permite migrar o schema no futuro.

const STORAGE_VERSION = 1;

export const STORAGE_KEYS = {
  theme: 'biblia:theme',
  bibleProgress: 'biblia:bible-progress',
  bibleVersion: 'biblia:bible-version',
  favorites: 'biblia:favorites',
  homeFavorites: 'biblia:home-favorites',
  anonymousFavorites: 'biblia:favorites:anonymous',
  settings: 'biblia:settings',
  voice: 'biblia:voice-settings',
  readingPlans: 'biblia:reading-plans',
  dailyNotification: 'biblia:daily-notification-scheduled',
  generatedOutlines: 'biblia:generated-outlines',
  highlights: 'biblia:highlights',
  onboardingSeen: 'biblia:onboarding-seen',
};

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    console.warn('[storage] localStorage indisponível:', err);
    return null;
  }
}

export function getItem(key, fallback = null) {
  const raw = readRaw(key);
  if (raw === null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'v' in parsed && 'data' in parsed) {
      return parsed.data;
    }
    return parsed;
  } catch (err) {
    console.warn(`[storage] dado corrompido em "${key}", ignorando.`, err);
    return fallback;
  }
}

export function setItem(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ v: STORAGE_VERSION, data: value }));
    return true;
  } catch (err) {
    console.warn(`[storage] falha ao gravar "${key}":`, err);
    return false;
  }
}

export function removeItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storage] falha ao remover "${key}":`, err);
  }
}

// Leitura com estado explícito, sem alterar os dados armazenados.
export function getItemStatus(key) {
  let raw;

  try {
    raw = window.localStorage.getItem(key);
  } catch (err) {
    console.warn('[storage] localStorage indisponível:', err);
    return { status: 'unavailable', value: null, raw: null };
  }

  if (raw === null) {
    return { status: 'missing', value: null, raw: null };
  }

  try {
    const parsed = JSON.parse(raw);
    const value = parsed && typeof parsed === 'object' &&
      'v' in parsed && 'data' in parsed
      ? parsed.data
      : parsed;

    return { status: 'ok', value, raw };
  } catch (err) {
    console.warn(`[storage] dado corrompido em "${key}".`, err);
    return { status: 'corrupt', value: null, raw };
  }
}
