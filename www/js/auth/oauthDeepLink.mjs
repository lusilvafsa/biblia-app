export const GOOGLE_OAUTH_REDIRECT =
  'com.biblia.deestudo://auth/callback';

const CALLBACK_PROTOCOL = 'com.biblia.deestudo:';
const CALLBACK_HOST = 'auth';
const CALLBACK_PATH = '/callback';
const ALLOWED_QUERY_KEYS = new Set([
  'code',
  'error',
  'error_code',
  'error_description',
]);

export function buildGoogleRedirect({ isNative, location }) {
  if (isNative) return GOOGLE_OAUTH_REDIRECT;

  const origin = location?.origin;
  if (!origin) throw new Error('Origem de retorno OAuth indisponível.');

  return location.hostname === 'lusilvafsa.github.io'
    ? `${origin}/biblia-app/`
    : `${origin}/`;
}

export function parseGoogleOAuthCallback(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.length > 8192) {
    return { ok: false, reason: 'invalid_url' };
  }

  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'invalid_url' };
  }

  if (
    url.protocol !== CALLBACK_PROTOCOL ||
    url.hostname !== CALLBACK_HOST ||
    url.pathname !== CALLBACK_PATH ||
    url.username ||
    url.password ||
    url.port ||
    url.hash
  ) {
    return { ok: false, reason: 'invalid_destination' };
  }

  for (const key of url.searchParams.keys()) {
    if (!ALLOWED_QUERY_KEYS.has(key)) {
      return { ok: false, reason: 'unexpected_parameter' };
    }
    if (url.searchParams.getAll(key).length !== 1) {
      return { ok: false, reason: 'duplicate_parameter' };
    }
  }

  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');
  if (code && !error && code.length <= 4096) {
    return { ok: true, type: 'code', code };
  }

  if (!code && error) {
    return {
      ok: true,
      type: 'error',
      error: /^[a-zA-Z0-9_.-]{1,80}$/.test(error)
        ? error
        : 'oauth_error',
    };
  }

  return { ok: false, reason: 'missing_or_conflicting_result' };
}

export function createGoogleOAuthCallbackProcessor({ exchangeCode }) {
  const seenCodes = new Set();

  return async function processCallback(rawUrl) {
    const parsed = parseGoogleOAuthCallback(rawUrl);
    if (!parsed.ok) return { status: 'invalid', reason: parsed.reason };
    if (parsed.type === 'error') {
      return {
        status: parsed.error === 'access_denied' ? 'cancelled' : 'error',
        errorCode: parsed.error,
      };
    }

    if (seenCodes.has(parsed.code)) return { status: 'duplicate' };
    seenCodes.add(parsed.code);
    if (seenCodes.size > 8) seenCodes.delete(seenCodes.values().next().value);

    try {
      const result = await exchangeCode(parsed.code);
      if (result?.error) return { status: 'error', errorCode: 'pkce_exchange_failed' };
      if (!result?.data?.session && !result?.data?.user) {
        return { status: 'error', errorCode: 'session_missing' };
      }
      return { status: 'authenticated' };
    } catch {
      return { status: 'error', errorCode: 'pkce_exchange_failed' };
    }
  };
}
