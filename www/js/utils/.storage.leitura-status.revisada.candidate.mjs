// Candidata: leitura com estado explícito.
// Não altera getItem, setItem ou removeItem.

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
