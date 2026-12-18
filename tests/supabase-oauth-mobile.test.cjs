const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const vendorDir = path.join(root, 'www/js/vendor/capacitor-oauth');

const officialBundles = [
  ['node_modules/@capacitor/core/dist/capacitor.js', 'core-8.6.0.js'],
  ['node_modules/@capacitor/app/dist/plugin.js', 'app-8.1.2.js'],
  ['node_modules/@capacitor/browser/dist/plugin.js', 'browser-8.0.5.js'],
];

function loadCapacitorRuntime(windowProperties = {}, { loadPlugins = true } = {}) {
  const runtime = vm.createContext({
    document: {
      hidden: false,
      addEventListener() {},
      removeEventListener() {},
    },
    navigator: { language: 'pt-BR' },
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
    URL,
  });
  Object.assign(runtime, windowProperties);
  runtime.window = runtime;

  vm.runInContext(
    fs.readFileSync(path.join(vendorDir, 'core-8.6.0.js'), 'utf8'),
    runtime,
    { filename: 'capacitor-core-8.6.0.js' }
  );

  if (loadPlugins) {
    for (const bundle of ['app-8.1.2.js', 'browser-8.0.5.js']) {
      vm.runInContext(
        fs.readFileSync(path.join(vendorDir, bundle), 'utf8'),
        runtime,
        { filename: bundle }
      );
    }
  }

  return runtime;
}

async function createAuthHarness({
  native,
  loadPlugins = true,
  launchUrl = '',
  failLaunchUrl = false,
} = {}) {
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
  };
  const appListeners = new Map();
  const browserListeners = new Map();
  const pluginState = {
    appListeners,
    browserListeners,
    getLaunchUrlCalls: 0,
    launchUrl,
    openedUrls: [],
    failLaunchUrl,
  };

  if (native) {
    window.androidBridge = {};
    window.Capacitor = {
      PluginHeaders: [
        {
          name: 'App',
          methods: [
            { name: 'addListener', rtype: 'callback' },
            { name: 'removeListener', rtype: 'callback' },
            { name: 'getLaunchUrl', rtype: 'promise' },
          ],
        },
        {
          name: 'Browser',
          methods: [
            { name: 'addListener', rtype: 'callback' },
            { name: 'removeListener', rtype: 'callback' },
            { name: 'open', rtype: 'promise' },
          ],
        },
      ],
      nativeCallback: (plugin, method, options, callback) => {
        const listeners = plugin === 'App' ? appListeners : browserListeners;
        if (method === 'addListener') {
          listeners.set(options.eventName, callback);
          return `${plugin}-${options.eventName}`;
        }
        if (method === 'removeListener') listeners.delete(options.eventName);
        return `${plugin}-${options.eventName || 'callback'}`;
      },
      nativePromise: async (plugin, method, options) => {
        if (plugin === 'App' && method === 'getLaunchUrl') {
          pluginState.getLaunchUrlCalls += 1;
          if (pluginState.failLaunchUrl) {
            throw new Error('launch URL unavailable');
          }
          return launchUrl ? { url: launchUrl } : { url: '' };
        }
        if (plugin === 'Browser' && method === 'open') {
          pluginState.openedUrls.push(options.url);
          return;
        }
        return;
      },
    };
  }

  const runtime = loadCapacitorRuntime(window, { loadPlugins });
  const appWindow = runtime.window;
  const registeredPlugins = appWindow.Capacitor?.Plugins || {};
  if (native && loadPlugins) {
    assert.ok(registeredPlugins.App, 'o bundle oficial deve registrar App');
    assert.ok(registeredPlugins.Browser, 'o bundle oficial deve registrar Browser');
  }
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
    + '\nglobalThis.__authTest = { entrarComGoogle, observarEstadoOAuthGoogle, nativeOAuthReady, initializeNativeOAuthDeepLinks, getOAuthStatus: () => googleOAuthStatus };';

  Object.assign(runtime, {
    supabase,
    buildGoogleRedirect,
    createGoogleOAuthCallbackProcessor,
    parseGoogleOAuthCallback,
  });
  vm.runInContext(executable, runtime, { filename: 'supabaseAuth.js' });
  return { auth: runtime.__authTest, calls, location, pluginState };
}

test('bundles Capacitor servidos são os artefatos oficiais do lockfile e carregam antes da aplicação', () => {
  for (const [packagePath, bundleName] of officialBundles) {
    const installed = fs.readFileSync(path.join(root, packagePath));
    const served = fs.readFileSync(path.join(vendorDir, bundleName));
    assert.deepEqual(served, installed, `${bundleName} deve corresponder ao pacote instalado`);
  }

  const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
  const corePosition = html.indexOf('js/vendor/capacitor-oauth/core-8.6.0.js');
  const appPosition = html.indexOf('js/vendor/capacitor-oauth/app-8.1.2.js');
  const browserPosition = html.indexOf('js/vendor/capacitor-oauth/browser-8.0.5.js');
  const mainPosition = html.indexOf('type="module" src="js/main.js"');
  assert.ok(corePosition >= 0 && appPosition > corePosition);
  assert.ok(browserPosition > appPosition && mainPosition > browserPosition);
});

test('bundles oficiais registram App e Browser sem Plugins pré-injetados', () => {
  const runtime = loadCapacitorRuntime({ androidBridge: {} });
  const window = runtime.window;

  assert.equal(typeof window.Capacitor.isNativePlatform, 'function');
  assert.equal(window.Capacitor.isNativePlatform(), true);
  assert.equal(typeof window.Capacitor.Plugins.App.addListener, 'function');
  assert.equal(typeof window.Capacitor.Plugins.App.getLaunchUrl, 'function');
  assert.equal(typeof window.Capacitor.Plugins.Browser.addListener, 'function');
  assert.equal(typeof window.Capacitor.Plugins.Browser.open, 'function');
  assert.ok(runtime.capacitorExports);
});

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

test('callback Android usa a URI definida para o fluxo Supabase', async () => {
  const { GOOGLE_OAUTH_REDIRECT } = await import('../www/js/auth/oauthDeepLink.mjs');
  const redirect = new URL(GOOGLE_OAUTH_REDIRECT);
  assert.equal(redirect.protocol, 'com.biblia.deestudo:');
  assert.equal(redirect.hostname, 'auth');
  assert.equal(redirect.pathname, '/callback');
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
  assert.match(auth, /nativeOAuthInitPromise/);
  assert.match(auth, /removeNativeOAuthListenerHandles/);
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

test('Capacitor nativo usa proxies oficiais para listeners, Browser.open e callback PKCE', async () => {
  const harness = await createAuthHarness({ native: true });

  await harness.auth.nativeOAuthReady;
  const { appListeners, browserListeners, getLaunchUrlCalls, openedUrls } = harness.pluginState;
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

test('fechar o navegador cancela o fluxo pendente sem expor códigos', async () => {
  const harness = await createAuthHarness({ native: true });
  await harness.auth.nativeOAuthReady;
  const states = [];
  harness.auth.observarEstadoOAuthGoogle((state) => states.push(state.status));
  await harness.auth.entrarComGoogle();

  harness.pluginState.browserListeners.get('browserFinished')();
  await new Promise((resolve) => setTimeout(resolve, 1550));

  assert.ok(states.includes('cancelled'));
  assert.deepEqual(harness.calls.exchangedCodes, []);
});

test('plugin oficial ausente produz erro controlado sem simular registro global', async () => {
  const harness = await createAuthHarness({ native: true, loadPlugins: false });
  await harness.auth.nativeOAuthReady;
  await assert.rejects(
    harness.auth.entrarComGoogle(),
    /Os recursos nativos de login não estão disponíveis/
  );
  assert.equal(harness.calls.oauth.length, 0);
});

test('inicialização repetida é idempotente e não duplica listeners', async () => {
  const harness = await createAuthHarness({ native: true });
  await harness.auth.nativeOAuthReady;
  await harness.auth.initializeNativeOAuthDeepLinks();
  await harness.auth.initializeNativeOAuthDeepLinks();

  assert.equal(harness.pluginState.appListeners.size, 1);
  assert.equal(harness.pluginState.browserListeners.size, 1);
  assert.equal(harness.pluginState.getLaunchUrlCalls, 1);
});

test('cold start troca callback de launch URL após registrar listener', async () => {
  const harness = await createAuthHarness({
    native: true,
    launchUrl: 'com.biblia.deestudo://auth/callback?code=cold-start-code',
  });
  await harness.auth.nativeOAuthReady;

  assert.equal(harness.pluginState.appListeners.has('appUrlOpen'), true);
  assert.deepEqual(harness.calls.exchangedCodes, ['cold-start-code']);
  assert.equal(harness.pluginState.getLaunchUrlCalls, 1);
});

test('cold start de retorno negado pelo provedor conclui como cancelamento', async () => {
  const harness = await createAuthHarness({
    native: true,
    launchUrl: 'com.biblia.deestudo://auth/callback?error=access_denied',
  });
  await harness.auth.nativeOAuthReady;

  assert.equal(harness.auth.getOAuthStatus().status, 'cancelled');
});

test('falha ao consultar launch URL remove os listeners registrados', async () => {
  const harness = await createAuthHarness({ native: true, failLaunchUrl: true });
  await harness.auth.nativeOAuthReady;

  assert.equal(harness.pluginState.appListeners.size, 0);
  assert.equal(harness.pluginState.browserListeners.size, 0);
  await assert.rejects(
    harness.auth.entrarComGoogle(),
    /Os recursos nativos de login não estão disponíveis/
  );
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
