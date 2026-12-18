import { supabase } from "./supabaseClient.js";
import {
  buildGoogleRedirect,
  createGoogleOAuthCallbackProcessor,
  parseGoogleOAuthCallback,
} from "./auth/oauthDeepLink.mjs";

const REMEMBERED_ACCOUNTS_KEY = "biblia:remembered-accounts";

let usuarioAtualEmMemoria = null;
let authInicializadoResolve;

const authInicializado = new Promise((resolve) => {
  authInicializadoResolve = resolve;
});

let primeiroEstadoRecebido = false;

const capacitor = typeof window !== "undefined" ? window.Capacitor : null;
const isNativeApp = capacitor?.isNativePlatform?.() === true;
// Os bundles oficiais de App/Browser são carregados antes dos módulos em
// www/index.html. Isso registra os proxies de verdade no runtime Capacitor;
// não presumimos que o objeto Plugins venha preenchido por um mock global.
const nativeAppPlugin = isNativeApp
  ? capacitor?.Plugins?.App
  : null;
const nativeBrowserPlugin = isNativeApp
  ? capacitor?.Plugins?.Browser
  : null;

let googleOAuthPending = false;
let googleOAuthCallbackInProgress = false;
let googleOAuthStatus = { status: "idle" };
const googleOAuthStatusListeners = new Set();
let browserCancelTimer = null;
let nativeOAuthInitError = false;
let nativeOAuthInitPromise = null;
const nativeOAuthListenerHandles = [];

function setGoogleOAuthStatus(status, errorCode = null) {
  googleOAuthStatus = { status, ...(errorCode ? { errorCode } : {}) };
  googleOAuthStatusListeners.forEach((listener) => {
    try {
      listener(googleOAuthStatus);
    } catch {
      // Um observador de interface não deve interromper o fluxo OAuth.
    }
  });
}

export function observarEstadoOAuthGoogle(callback) {
  googleOAuthStatusListeners.add(callback);
  return () => googleOAuthStatusListeners.delete(callback);
}

const processGoogleOAuthCallback = createGoogleOAuthCallbackProcessor({
  exchangeCode: async (code) => {
    const result = await supabase.auth.exchangeCodeForSession(code);
    if (!result.error) {
      const email = result.data?.user?.email || result.data?.session?.user?.email;
      if (email) lembrarConta(email);
    }
    return result;
  },
});

async function handleNativeOAuthCallback(rawUrl) {
  const parsed = parseGoogleOAuthCallback(rawUrl);
  if (!parsed.ok) {
    // Links que não apontam exatamente para o callback não fazem parte deste fluxo.
    if (parsed.reason === "invalid_url" || parsed.reason === "invalid_destination") return;
    if (googleOAuthPending) {
      googleOAuthPending = false;
      setGoogleOAuthStatus("error", "invalid_callback");
    }
    return;
  }

  if (googleOAuthCallbackInProgress) return;
  // Um callback pode iniciar uma instância fria do app; a intenção OAuth e o
  // verifier PKCE sobrevivem no localStorage privado do WebView.
  if (parsed.type === "code" || parsed.type === "error") {
    googleOAuthPending = true;
  }
  if (!googleOAuthPending) return;
  if (browserCancelTimer) clearTimeout(browserCancelTimer);
  googleOAuthCallbackInProgress = true;
  setGoogleOAuthStatus("processing");

  const result = await processGoogleOAuthCallback(rawUrl);
  googleOAuthCallbackInProgress = false;
  googleOAuthPending = false;

  if (result.status === "authenticated") {
    setGoogleOAuthStatus("authenticated");
  } else if (result.status === "cancelled") {
    setGoogleOAuthStatus("cancelled");
  } else if (result.status === "duplicate") {
    // O primeiro processamento continua sendo a fonte do resultado.
  } else {
    setGoogleOAuthStatus("error", result.errorCode || result.reason || "oauth_failed");
  }
}

async function removeNativeOAuthListenerHandles() {
  const handles = nativeOAuthListenerHandles.splice(0);
  await Promise.allSettled(
    handles.map((handle) => handle?.remove?.())
  );
}

function initializeNativeOAuthDeepLinks() {
  if (!isNativeApp || !nativeAppPlugin || !nativeBrowserPlugin) {
    return Promise.resolve();
  }
  if (nativeOAuthInitPromise) return nativeOAuthInitPromise;

  nativeOAuthInitPromise = (async () => {
    try {
      // Registrar o evento antes de consultar a URL inicial evita perder retornos
      // enquanto o WebView está inicializando após um deep link.
      const appHandle = await nativeAppPlugin.addListener("appUrlOpen", ({ url }) => {
        void handleNativeOAuthCallback(url);
      });
      nativeOAuthListenerHandles.push(appHandle);

      const browserHandle = await nativeBrowserPlugin.addListener("browserFinished", () => {
        if (!googleOAuthPending || googleOAuthCallbackInProgress) return;
        if (browserCancelTimer) clearTimeout(browserCancelTimer);
        browserCancelTimer = setTimeout(() => {
          if (!googleOAuthPending || googleOAuthCallbackInProgress) return;
          googleOAuthPending = false;
          setGoogleOAuthStatus("cancelled");
        }, 1500);
      });
      nativeOAuthListenerHandles.push(browserHandle);

      const launch = await nativeAppPlugin.getLaunchUrl();
      if (launch?.url) await handleNativeOAuthCallback(launch.url);
    } catch {
      await removeNativeOAuthListenerHandles();
      nativeOAuthInitError = true;
      setGoogleOAuthStatus("error", "deep_link_listener_unavailable");
    }
  })();

  return nativeOAuthInitPromise;
}

const nativeOAuthReady = initializeNativeOAuthDeepLinks();

supabase.auth.onAuthStateChange((event, session) => {
  usuarioAtualEmMemoria = session?.user ?? null;

  if (!primeiroEstadoRecebido) {
    primeiroEstadoRecebido = true;

    if (authInicializadoResolve) {
      authInicializadoResolve(usuarioAtualEmMemoria);
      authInicializadoResolve = null;
    }
  }

  console.log("[Supabase Auth] Estado:", event);

  if (googleOAuthCallbackInProgress && event === "SIGNED_IN" && session?.user?.email) {
    lembrarConta(session.user.email);
  }
});

export function aguardarAuthInicial() {
  return authInicializado;
}

function readRememberedAccounts() {
  try {
    const raw = window.localStorage.getItem(
      REMEMBERED_ACCOUNTS_KEY
    );

    if (!raw) return [];

    const accounts = JSON.parse(raw);

    return Array.isArray(accounts)
      ? accounts.filter(
          (email) =>
            typeof email === "string" &&
            email.trim()
        )
      : [];
  } catch (error) {
    console.warn(
      "[Supabase Auth] Erro ao ler contas lembradas:",
      error
    );

    return [];
  }
}

function saveRememberedAccounts(accounts) {
  try {
    window.localStorage.setItem(
      REMEMBERED_ACCOUNTS_KEY,
      JSON.stringify(accounts)
    );
  } catch (error) {
    console.warn(
      "[Supabase Auth] Erro ao salvar contas lembradas:",
      error
    );
  }
}

export function lembrarConta(email) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (!normalizedEmail) return;

  const accounts = readRememberedAccounts();

  const filtered = accounts.filter(
    (item) => item !== normalizedEmail
  );

  filtered.unshift(normalizedEmail);

  saveRememberedAccounts(
    filtered.slice(0, 10)
  );
}

export function contasLembradas() {
  return readRememberedAccounts();
}

export function esquecerConta(email) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (!normalizedEmail) return;

  saveRememberedAccounts(
    readRememberedAccounts().filter(
      (item) => item !== normalizedEmail
    )
  );
}

export async function excluirContaAtual() {
  const { data: sessao } = await supabase.auth.getSession();
  const user = sessao?.session?.user;

  if (!user) {
    throw new Error("Entre na sua conta para excluí-la.");
  }

  const { data, error } = await supabase.functions.invoke(
    "excluir-conta",
    { body: { confirmacao: "EXCLUIR" } }
  );

  if (error || !data?.sucesso) {
    console.error("[Supabase Auth] Erro ao excluir conta:");
    throw new Error("Não foi possível excluir a conta agora. Tente novamente.");
  }

  esquecerConta(user.email || "");

  const chaves = [
    "biblia:favorites",
    "biblia:highlights",
    "biblia:reading-plans",
    "biblia:bible-progress",
    "biblia:home-favorites",
    "biblia:plans-started",
    "biblia:plans-partial",
  ];
  for (const base of chaves) {
    try {
      window.localStorage.removeItem(base + ":" + user.id);
    } catch (_e) {
      /* ignora */
    }
  }

  await supabase.auth.signOut({ scope: "local" });
}

export async function criarConta(email, senha) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  const { data, error } =
    await supabase.auth.signUp({
      email: normalizedEmail,
      password: senha,
      options: {
        data: {
          email: normalizedEmail,
        },
      },
    });

  if (error) {
    console.error("[Supabase Auth] Erro ao criar conta:");
    throw error;
  }

  const user = data?.user;

  if (!user) {
    throw new Error(
      "O Supabase não retornou um usuário após o cadastro."
    );
  }

  lembrarConta(user.email || normalizedEmail);

  console.log("[Supabase Auth] Cadastro concluído.");

  if (!data.session) {
    console.log(
      "[Supabase Auth] Cadastro criado. Confirmação de e-mail pode ser necessária."
    );
  }

  return user;
}

export async function entrar(email, senha) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: senha,
    });

  if (error) {
    console.error("[Supabase Auth] Erro no login:");
    throw error;
  }

  const user = data?.user;

  if (!user) {
    throw new Error(
      "O Supabase não retornou um usuário após o login."
    );
  }

  lembrarConta(user.email || normalizedEmail);

  console.log("[Supabase Auth] Login concluído.");

  return user;
}

export async function entrarComGoogle() {
  const redirectTo = buildGoogleRedirect({
    isNative: isNativeApp,
    location: window.location,
  });

  if (isNativeApp) {
    if (googleOAuthPending) return null;
    await nativeOAuthReady;
    if (nativeOAuthInitError || !nativeAppPlugin || !nativeBrowserPlugin) {
      throw new Error("Os recursos nativos de login não estão disponíveis.");
    }

    googleOAuthPending = true;
    setGoogleOAuthStatus("opening");
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;

      const authorizeUrl = new URL(data?.url || "");
      if (
        authorizeUrl.protocol !== "https:" ||
        authorizeUrl.hostname !== "uescntrcecdkonpbkkhc.supabase.co" ||
        authorizeUrl.pathname !== "/auth/v1/authorize"
      ) {
        throw new Error("O endereço de autorização retornado é inválido.");
      }

      setGoogleOAuthStatus("waiting");
      await nativeBrowserPlugin.open({ url: authorizeUrl.toString() });
      return null;
    } catch {
      googleOAuthPending = false;
      setGoogleOAuthStatus("error", "oauth_start_failed");
      throw new Error("Não foi possível iniciar o login Google. Verifique a conexão e tente novamente.");
    }
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      queryParams: { prompt: "select_account" },
    },
  });

  if (error) throw error;
  return null;
}

export async function sair() {
  const { error } =
    await supabase.auth.signOut();

  if (error) {
    console.error("[Supabase Auth] Erro ao sair:");
    throw error;
  }
}

export function observarUsuario(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      callback(session?.user ?? null);
    }
  );

  return () => {
    subscription.unsubscribe();
  };
}

export function usuarioAtual() {
  return usuarioAtualEmMemoria;
}

export async function sessaoAtual() {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data?.session ?? null;
}
