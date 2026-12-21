import { getSupabaseAuthOptions } from "./auth/supabaseAuthOptions.mjs";

const createClient = globalThis.supabase?.createClient;

if (typeof createClient !== "function") {
  throw new Error("Biblioteca local do Supabase não foi carregada.");
}

const SUPABASE_URL = "https://uescntrcecdkonpbkkhc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_8rMT79XHVmKye5L7g4G05Q_1vUofPO9";

const isNativeApp =
  typeof window !== "undefined" &&
  window.Capacitor?.isNativePlatform?.() === true;

const webAuthOptions = {
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
  flowType: "pkce",
};

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    // No Android, AppUrlOpen troca o código. Na web, o cliente processa
    // o retorno na própria URL; ambas as plataformas persistem a sessão.
    auth: getSupabaseAuthOptions(isNativeApp, webAuthOptions),
  },
);
