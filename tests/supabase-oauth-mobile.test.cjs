const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

async function createAuthHarness({ native, plugins = {} }) {
  const { buildGoogleRedirect, createGoogleOAuthCallbackProcessor, parseGoogleOAuthCallback } =
    await import('../www/js/auth/oauthDeepLink.mjs');
  const source = fs.readFileSync(path.join(root, 'www/js/supabaseAuth.js'), 'utf8');
  const projectHost = source.match(/authorizeUrl\.hostname !== "([^"]+)"/)?.[1];
  assert.ok(projectHost, 'o host de autorização deve continuar validado no código');

  const calls = { oauth: [], exchangedCodes: [] };
  const localStorageValues = new Map();
  const location = native
    ? { origin: 'capacitor://localhost', hostname: 'localhost' }
    : { origin: 'http://localhost:3000', hostname: 'localhost' };
  const window = {
    location,
    localStorage: {
      getItem: (key) => localStorageValues.get(key) || null,
      setItem: (key, value) => localStorageValues.set(key, value),
    },
    Capacitor: {
      isNativePlatform: () => native,
      ...(native ? { Plugins: plugins } : {}),
    },
  };
  const supabase = {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signInWithOAuth: async (options) => {
        calls.oauth.push(options);
        return {
          data: { url: `https://${projectHost}/auth/v1/authorize?provider=google` },
          error: null,
        };
      },
      exchangeCodeForSession: async (code) => {
        calls.exchangedCodes.push(code);
        return {
          data: { session: { user: { email: 'oauth-test@example.invalid' } } },
          error: null,
        };
      },
    },
  };

  const executable = source
    .replace(/^import\s+\{\s*supabase\s*\}\s+from\s+["']\.\/supabaseClient\.js["'];\s*/m, '')
    .replace(/^import\s+\{[\s\S]*?\}\s+from\s+["']\.\/auth\/oauthDeepLink\.mjs["'];\s*/m, '')
    .replace(/^export\s+/gm, '')
    + '\nglobalThis.__authTest = { entrarComGoogle, observarEstadoOAuthGoogle, nativeOAuthReady };';

  const context = vm.createContext({
    window,
    supabase,
    buildGoogleRedirect,
    createGoogleOAuthCallbackProcessor,
    parseGoogleOAuthCallback,
    URL,
    console: { log() {}, warn() {}, error() {} },
  });
  vm.runInContext(executable, context, { filename: 'supabaseAuth.js' });
  return { auth: context.__authTest, calls, location };
}

test('redirect Google preserva Android, localhost e GitHub Pages', async () => {
  const { buildGoogleRedirect, GOOGLE_OAUTH_REDIRECT } = await import(
    '../www/js/auth/oauthDeepLink.mjs'
  );

  assert.equal(
    buildGoogleRedirect({ isNative: true, location: { origin: 'capacitor://localhost' } }),
    GOOGLE_OAUTH_REDIRECT
  );
  assert.equal(
    buildGoogleRedirect({ isNative: false, location: { hostname: 'localhost', origin: 'http://localhost:3000' } }),
    'http://localhost:3000/'
  );
  assert.equal(
    buildGoogleRedirect({ isNative: false, location: { hostname: 'lusilvafsa.github.io', origin: 'https://lusilvafsa.github.io' } }),
    'https://lusilvafsa.github.io/biblia-app/'
  );
  assert.equal(
    buildGoogleRedirect({ isNative: false, location: { hostname: 'biblia-de-estudo-ls.vercel.app', origin: 'https://biblia-de-estudo-ls.vercel.app' } }),
    'https://biblia-de-estudo-ls.vercel.app/'
  );
});

test('callback só aceita scheme, host, path e parâmetros esperados', async () => {
  const { parseGoogleOAuthCallback } = await import('../www/js/auth/oauthDeepLink.mjs');

  assert.deepEqual(
    parseGoogleOAuthCallback('com.biblia.deestudo://auth/callback?code=abc123'),
    { ok: true, type: 'code', code: 'abc123' }
  );
  assert.deepEqual(
    parseGoogleOAuthCallback('com.biblia.deestudo://auth/callback?error=access_denied'),
    { ok: true, type: 'error', error: 'access_denied' }
  );
  for (const url of [
    'https://auth/callback?code=x',
    'com.biblia.deestudo://wrong/callback?code=x',
    'com.biblia.deestudo://auth/other?code=x',
    'com.biblia.deestudo://auth/callback?code=x&code=y',
    'com.biblia.deestudo://auth/callback?code=x&redirect=https://attacker.invalid',
    'com.biblia.deestudo://auth/callback?code=x#fragment',
    'com.biblia.deestudo://auth/callback?code=x&error=denied',
  ]) {
    assert.equal(parseGoogleOAuthCallback(url).ok, false, url);
  }
});

test('callback duplicado troca PKCE uma única vez', async () => {
  const { createGoogleOAuthCallbackProcessor } = await import('../www/js/auth/oauthDeepLink.mjs');
  let calls = 0;
  const process = createGoogleOAuthCallbackProcessor({
    exchangeCode: async () => {
      calls += 1;
      return { data: { session: { user: { id: 'u1' } } }, error: null };
    },
  });

  const callback = 'com.biblia.deestudo://auth/callback?code=one-use';
  assert.deepEqual(await process(callback), { status: 'authenticated' });
  assert.deepEqual(await process(callback), { status: 'duplicate' });
  assert.equal(calls, 1);
});

test('callback PKCE expõe erro genérico sem propagar detalhes sensíveis', async () => {
  const { createGoogleOAuthCallbackProcessor } = await import('../www/js/auth/oauthDeepLink.mjs');
  const process = createGoogleOAuthCallbackProcessor({
    exchangeCode: async () => ({
      data: null,
      error: new Error('sensitive internal detail'),
    }),
  });

  assert.deepEqual(
    await process('com.biblia.deestudo://auth/callback?code=bad'),
    { status: 'error', errorCode: 'pkce_exchange_failed' }
  );
  assert.deepEqual(
    await process('com.biblia.deestudo://auth/callback?error=access_denied'),
    { status: 'cancelled', errorCode: 'access_denied' }
  );
});

test('OAuth nativo usa PKCE, prompt de escolha e listeners App/Browser sem Firebase', () => {
  const auth = fs.readFileSync(path.join(root, 'www/js/supabaseAuth.js'), 'utf8');
  const client = fs.readFileSync(path.join(root, 'www/js/supabaseClient.js'), 'utf8');

  assert.match(auth, /capacitor\?\.Plugins\?\.App/);
  assert.match(auth, /capacitor\?\.Plugins\?\.Browser/);
  assert.doesNotMatch(auth, /capacitor\?\.registerPlugin/);
  assert.match(auth, /addListener\("appUrlOpen"/);
  assert.match(auth, /addListener\("browserFinished"/);
  assert.match(auth, /getLaunchUrl\(\)/);
  assert.match(auth, /nativeBrowserPlugin\.open\(\{\s*url:\s*authorizeUrl\.toString\(\)\s*\}\)/);
  assert.match(auth, /skipBrowserRedirect:\s*true/);
  assert.match(auth, /queryParams:\s*\{\s*prompt:\s*"select_account"/);
  assert.match(auth, /exchangeCodeForSession\(code\)/);
  assert.doesNotMatch(auth, /FirebaseAuthentication|signInWithIdToken/);
  assert.match(client, /getSupabaseAuthOptions\(isNativeApp,\s*webAuthOptions\)/);
});

test('Capacitor nativo usa proxies App/Browser para listeners, cold start, Browser.open e callback PKCE', async () => {
  const appListeners = new Map();
  const browserListeners = new Map();
  let getLaunchUrlCalls = 0;
  const openedUrls = [];
  const appPlugin = {
    addListener: async (name, callback) => {
      appListeners.set(name, callback);
      return { remove: async () => appListeners.delete(name) };
    },
    getLaunchUrl: async () => {
      getLaunchUrlCalls += 1;
      return { url: '' };
    },
  };
  const browserPlugin = {
    addListener: async (name, callback) => {
      browserListeners.set(name, callback);
      return { remove: async () => browserListeners.delete(name) };
    },
    open: async (options) => openedUrls.push(options.url),
  };
  const harness = await createAuthHarness({
    native: true,
    plugins: { App: appPlugin, Browser: browserPlugin },
  });

  await harness.auth.nativeOAuthReady;
  assert.equal(appListeners.has('appUrlOpen'), true);
  assert.equal(browserListeners.has('browserFinished'), true);
  assert.equal(getLaunchUrlCalls, 1);

  const states = [];
  harness.auth.observarEstadoOAuthGoogle((state) => states.push(state.status));
  await harness.auth.entrarComGoogle();

  assert.equal(harness.calls.oauth.length, 1);
  assert.equal(harness.calls.oauth[0].provider, 'google');
  assert.equal(harness.calls.oauth[0].options.redirectTo, 'com.biblia.deestudo://auth/callback');
  assert.equal(harness.calls.oauth[0].options.skipBrowserRedirect, true);
  assert.equal(harness.calls.oauth[0].options.queryParams.prompt, 'select_account');
  assert.equal(openedUrls.length, 1);
  assert.equal(new URL(openedUrls[0]).protocol, 'https:');

  appListeners.get('appUrlOpen')({
    url: 'com.biblia.deestudo://auth/callback?code=native-test-code',
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(harness.calls.exchangedCodes, ['native-test-code']);
  assert.ok(states.includes('authenticated'));
});

test('plugins nativos ausentes produzem erro controlado antes de iniciar OAuth', async () => {
  for (const plugins of [{}, { App: {} }, { Browser: {} }]) {
    const harness = await createAuthHarness({ native: true, plugins });
    await harness.auth.nativeOAuthReady;
    await assert.rejects(
      harness.auth.entrarComGoogle(),
      /Os recursos nativos de login não estão disponíveis/
    );
    assert.equal(harness.calls.oauth.length, 0);
  }
});

test('fluxo web não consulta nem exige Capacitor.Plugins', async () => {
  const harness = await createAuthHarness({ native: false });
  await harness.auth.nativeOAuthReady;
  await harness.auth.entrarComGoogle();

  assert.equal(harness.calls.oauth.length, 1);
  assert.equal(harness.calls.oauth[0].options.redirectTo, 'http://localhost:3000/');
  assert.equal(harness.calls.oauth[0].options.queryParams.prompt, 'select_account');
  assert.equal(harness.calls.oauth[0].options.skipBrowserRedirect, undefined);
});

test('login por senha e cadastro continuam ligados ao Supabase Auth', () => {
  const auth = fs.readFileSync(path.join(root, 'www/js/supabaseAuth.js'), 'utf8');
  assert.match(auth, /signInWithPassword/);
  assert.match(auth, /auth\.signUp/);
  assert.match(auth, /auth\.signOut/);
  assert.match(auth, /biblia:remembered-accounts/);
});

test('sessões persistem e detecção de callback varia por plataforma', async () => {
  const { getSupabaseAuthOptions } = await import(
    '../www/js/auth/supabaseAuthOptions.mjs'
  );
  const web = getSupabaseAuthOptions(false);
  const native = getSupabaseAuthOptions(true);

  assert.equal(web.persistSession, true);
  assert.equal(native.persistSession, true);
  assert.equal(web.autoRefreshToken, true);
  assert.equal(native.autoRefreshToken, true);
  assert.equal(web.detectSessionInUrl, true);
  assert.equal(native.detectSessionInUrl, false);
  assert.equal(web.flowType, 'pkce');
  assert.equal(native.flowType, 'pkce');
});
