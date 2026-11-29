// Candidata: leitura com estado explícito.
// Mantém getItem, setItem e removeItem compatíveis com o aplicativo.

const STORAGE_VERSION = 1;

export function getItemStatus(key) {
  let raw;

  try {
    raw = window.localStorage.getItem(key);
  } catch (err) {
    console.warn('[storage] localStorage indisponível:', err);
    return { status: 'unavailable', value: null };
  }

  if (raw === null) {
    return { status: 'missing', value: null };
  }

  try {
    const parsed = JSON.parse(raw);

    if (
      parsed &&
      typeof parsed === 'object' &&
      'v' in parsed &&
      'data' in parsed
    ) {
      return { status: 'ok', value: parsed.data };
    }

    return { status: 'ok', value: parsed };
  } catch (err) {
    console.warn(`[storage] dado corrompido em "${key}".`, err);
    return { status: 'corrupt', value: null };
  }
}
