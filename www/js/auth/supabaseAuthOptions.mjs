const webAuthOptions = Object.freeze({
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
  flowType: 'pkce',
});

export function getSupabaseAuthOptions(isNativeApp, webOptions) {
  const defaults = webOptions || webAuthOptions;
  return isNativeApp
    ? { ...defaults, detectSessionInUrl: false }
    : { ...defaults };
}
