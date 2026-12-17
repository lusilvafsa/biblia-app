const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

async function loadGenerator() {
  return import('../www/js/features/ministry/ministryOutlineGeneration.mjs');
}

const USER = { id: 'd3c50888-c59a-4ec0-9dc4-39ad9e8638ef' };
const CONVERSATION_ID = '3f50cc5c-c155-4f76-88a2-cafbd2e4e163';

function createClient({ responses, failAssistantSave = false, refreshSession } = {}) {
  const calls = { conversation: [], messages: [], updates: [], invokes: [] };
  const client = {
    calls,
    auth: {
      async refreshSession() {
        return refreshSession || {
          data: { session: { access_token: 'fresh-token-test', user: USER } },
          error: null,
        };
      },
    },
    from(table) {
      if (table === 'assistente_conversas') {
        return {
          insert(row) {
            calls.conversation.push(row);
            return { select: () => ({ single: async () => ({ data: { id: CONVERSATION_ID }, error: null }) }) };
          },
          update(row) {
            calls.updates.push(row);
            return { eq: () => ({ eq: async () => ({ error: null }) }) };
          },
        };
      }
      if (table === 'assistente_mensagens') {
        return {
          async insert(row) {
            calls.messages.push(row);
            if (failAssistantSave && row.role === 'assistant') {
              return { error: Object.assign(new Error('access token private prompt'), { code: '42501' }) };
            }
            return { error: null };
          },
        };
      }
      throw new Error(`Tabela inesperada: ${table}`);
    },
    functions: {
      async invoke(name, options) {
        calls.invokes.push({ name, options });
        return responses.shift();
      },
    },
  };
  return client;
}

function httpError(status, erro) {
  const response = {
    status,
    async json() { return { erro }; },
    clone() { return this; },
  };
  return Object.assign(new Error('Bearer segredo-de-teste'), {
    code: 'FunctionsHttpError',
    context: response,
  });
}

test('cria conversa, persiste tema, envia contrato remoto e apresenta resposta válida', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({ responses: [{ data: { sucesso: true, mensagem: '  **Texto base**  ' }, error: null }] });

  const result = await generateMinistryOutline(client, { tema: ' Dízimo ', usuario: USER });

  assert.equal(client.calls.conversation[0].user_id, USER.id);
  assert.equal(client.calls.conversation[0].titulo, 'Ministração: Dízimo');
  assert.deepEqual(client.calls.messages[0], {
    conversa_id: CONVERSATION_ID,
    user_id: USER.id,
    role: 'user',
    conteudo: 'Crie uma ministração sobre o tema: Dízimo',
  });
  assert.equal(client.calls.invokes[0].name, 'assistente-biblico');
  assert.deepEqual(client.calls.invokes[0].options.body, {
    mensagem: 'Crie uma ministração sobre o tema: Dízimo',
    conversaId: CONVERSATION_ID,
  });
  assert.deepEqual(client.calls.messages[1], {
    conversa_id: CONVERSATION_ID,
    user_id: USER.id,
    role: 'assistant',
    conteudo: '**Texto base**',
  });
  assert.equal(client.calls.updates.length, 1);
  assert.equal(result, '**Texto base**');
});

test('rejeita tema vazio ou inválido antes de criar conversa', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({ responses: [] });

  for (const tema of ['', '   ', null, 42]) {
    await assert.rejects(
      generateMinistryOutline(client, { tema, usuario: USER }),
      /tema válido/i,
    );
  }
  assert.equal(client.calls.conversation.length, 0);
  assert.equal(client.calls.invokes.length, 0);
});

test('rejeita sessão ausente sem iniciar gravação nem chamada remota', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({ responses: [] });

  await assert.rejects(
    generateMinistryOutline(client, { tema: 'Dízimo' }),
    error => error.status === 401 && /entre na sua conta/i.test(error.message),
  );
  assert.equal(client.calls.conversation.length, 0);
  assert.equal(client.calls.invokes.length, 0);
});

test('renova a sessão uma vez após 401 e repete a chamada com o mesmo payload', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({ responses: [
    { data: null, error: httpError(401, 'Sessão inválida.') },
    { data: { sucesso: true, mensagem: 'Esboço autenticado.' }, error: null },
  ] });

  const result = await generateMinistryOutline(client, { tema: 'Dízimo', usuario: USER });

  assert.equal(result, 'Esboço autenticado.');
  assert.equal(client.calls.invokes.length, 2);
  assert.deepEqual(client.calls.invokes[0].options.body, client.calls.invokes[1].options.body);
});

test('mapeia erros HTTP e preserva a causa segura da Edge Function', async () => {
  const { generateMinistryOutline } = await loadGenerator();

  for (const [status, body, expected] of [
    [400, 'Conversa inválida. Abra ou crie uma conversa antes de enviar sua pergunta.', /conversa inválida/i],
    [401, 'Sessão inválida.', /sessão expirou/i],
    [403, 'Sem acesso.', /não tem autorização/i],
    [404, 'Conversa não encontrada.', /conversa do Assistente não foi encontrada/i],
    [409, 'Mensagem divergente.', /conversa mudou/i],
    [429, 'Limite diário atingido.', /limite diário/i],
    [500, 'Falha interna privada.', /temporariamente indisponível/i],
  ]) {
    const responses = [{ data: null, error: httpError(status, body) }];
    if (status === 401) responses.push({ data: null, error: httpError(status, body) });
    const client = createClient({ responses });
    await assert.rejects(
      generateMinistryOutline(client, { tema: 'Dízimo', usuario: USER }),
      error => error.status === status && expected.test(error.message),
    );
  }
});

test('falha ao renovar sessão expirada sem expor token ou mensagem bruta', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({
    responses: [{ data: null, error: httpError(401, 'Sessão inválida.') }],
    refreshSession: {
      data: { session: null },
      error: Object.assign(new Error('Bearer token-privado'), { code: 'refresh_failed' }),
    },
  });

  await assert.rejects(
    generateMinistryOutline(client, { tema: 'Dízimo', usuario: USER }),
    error => {
      assert.equal(error.status, 401);
      assert.match(error.message, /sessão expirou/i);
      assert.doesNotMatch(error.message, /token-privado|Bearer/);
      return true;
    },
  );
  assert.equal(client.calls.invokes.length, 1);
});

test('não apresenta corpo de erro arbitrário que possa conter credenciais', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({ responses: [{
    data: null,
    error: httpError(400, 'Bearer credencial-privada'),
  }] });

  await assert.rejects(
    generateMinistryOutline(client, { tema: 'Dízimo', usuario: USER }),
    error => {
      assert.match(error.message, /Edge Function recusou/i);
      assert.doesNotMatch(error.message, /credencial-privada|Bearer/);
      return true;
    },
  );
});

test('resposta válida continua disponível mesmo se persistir o histórico falhar', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const client = createClient({
    failAssistantSave: true,
    responses: [{ data: { sucesso: true, mensagem: 'Esboço disponível.' }, error: null }],
  });
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args);

  try {
    assert.equal(await generateMinistryOutline(client, { tema: 'Dízimo', usuario: USER }), 'Esboço disponível.');
  } finally {
    console.warn = originalWarn;
  }

  assert.ok(warnings.length);
  assert.doesNotMatch(JSON.stringify(warnings), /access token private prompt|Dízimo|Bearer/);
});

test('rejeita resposta incompatível e tema acima do limite da função', async () => {
  const { generateMinistryOutline } = await loadGenerator();
  const invalidResponse = createClient({ responses: [{ data: { sucesso: true, mensagem: '' }, error: null }] });
  await assert.rejects(
    generateMinistryOutline(invalidResponse, { tema: 'Dízimo', usuario: USER }),
    /resposta inválida/i,
  );

  const oversized = createClient({ responses: [] });
  await assert.rejects(
    generateMinistryOutline(oversized, { tema: 'x'.repeat(8000), usuario: USER }),
    /tema ficou longo demais/i,
  );
  assert.equal(oversized.calls.conversation.length, 0);
  assert.equal(oversized.calls.invokes.length, 0);
});

test('aguarda autenticação e usa a arte original do anjo no botão do Guia', () => {
  const source = fs.readFileSync('www/js/features/ministry/ministryList.js', 'utf8');
  const icons = fs.readFileSync('www/js/components/icons.js', 'utf8');

  assert.match(source, /await aguardarAuthInicial\(\)/);
  assert.match(source, /supabase\.auth\.getSession\(\)/);
  assert.match(source, /supabase\.auth\.getUser\(\)/);
  assert.match(source, /authData\.session\.user\.id/);
  assert.match(source, /class="ministry-ai-icon">\$\{icons\.angel\}/);
  assert.match(source, /className: 'plan-icon-box', html: icons\.angel/);
  assert.match(source, /class="ministry-generated-title"[^>]*><span class="ministry-ai-icon">\$\{icons\.angel\}/);
  assert.match(source, /showGeneratedOutline\(chave, outline\)/);
  assert.match(icons, /angel:\s*'<img src="assets\/icons\/assistant-angel\.jpg"/);
  assert.doesNotMatch(source, /sparkles \|\| '✨'\} Gerar esboço com o Assistente/);
});
