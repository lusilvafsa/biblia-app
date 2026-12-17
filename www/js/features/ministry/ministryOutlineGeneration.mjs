const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SAFE_FUNCTION_ERRORS = new Set([
  'Corpo da requisição inválido.',
  'Informe uma mensagem.',
  'A mensagem é muito longa. Tente resumir sua pergunta.',
  'Conversa inválida. Abra ou crie uma conversa antes de enviar sua pergunta.',
]);

function statusFor(error) {
  const status = Number(error?.context?.status ?? error?.status);
  return Number.isInteger(status) ? status : null;
}

function safeCode(error) {
  const value = typeof error?.code === 'string' ? error.code : '';
  return /^[A-Za-z0-9_-]{1,48}$/.test(value) ? value : undefined;
}

function logSafeFailure(stage, error) {
  // Nunca registra mensagem, body, sessão, tema, user_id ou token.
  console.warn('[Ministry Outline] Falha de integração:', {
    stage,
    status: statusFor(error),
    code: safeCode(error),
  });
}

async function readServerMessage(error) {
  const response = error?.context;
  if (!response) return '';

  try {
    const readable = typeof response.clone === 'function' ? response.clone() : response;
    const body = typeof readable.json === 'function' ? await readable.json() : null;
    const message = typeof body?.erro === 'string' ? body.erro.trim() : '';
    return SAFE_FUNCTION_ERRORS.has(message) ? message : '';
  } catch (_error) {
    return '';
  }
}

function messageForStatus(status, serverMessage = '') {
  if (status === 401) return 'Sua sessão expirou ou não está válida. Entre novamente e tente gerar o esboço.';
  if (status === 403) return 'Sua conta não tem autorização para usar o Assistente Bíblico.';
  if (status === 404) return 'A conversa do Assistente não foi encontrada. Tente gerar novamente.';
  if (status === 409) return 'A conversa mudou antes do envio. Tente gerar o esboço novamente.';
  if (status === 429) return 'O limite diário do Assistente Bíblico foi atingido. Tente novamente amanhã.';
  if (status === 400) return serverMessage || 'A Edge Function recusou a solicitação. Confira o tema e tente novamente.';
  if (status !== null && status >= 500) return 'O Assistente Bíblico está temporariamente indisponível. Tente novamente.';
  return 'Não foi possível conectar ao Assistente Bíblico. Verifique sua conexão e tente novamente.';
}

function errorWithStatus(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function createConversation(client, user, tema) {
  const { data, error } = await client
    .from('assistente_conversas')
    .insert({ user_id: user.id, titulo: `Ministração: ${tema}`.slice(0, 120) })
    .select('id')
    .single();

  if (error) throw error;
  if (!UUID_PATTERN.test(data?.id || '')) {
    throw new Error('O banco não retornou um identificador de conversa válido.');
  }
  return data.id;
}

async function saveMessage(client, conversaId, userId, role, conteudo) {
  const { error } = await client.from('assistente_mensagens').insert({
    conversa_id: conversaId,
    user_id: userId,
    role,
    conteudo: String(conteudo || '').slice(0, 20000),
  });
  if (error) throw error;
}

async function invokeWithCurrentSession(client, body, userId) {
  let result;
  try {
    result = await client.functions.invoke('assistente-biblico', { body });
  } catch (error) {
    logSafeFailure('edge-invoke', error);
    throw new Error(messageForStatus(statusFor(error)));
  }

  if (result.error && statusFor(result.error) === 401) {
    // invoke consulta a sessão atual do cliente para gerar Authorization.
    // Se o primeiro token venceu durante a espera do usuário, renova e tenta
    // uma única vez, sem logar nem expor o conteúdo da sessão.
    let refresh;
    try {
      refresh = await client.auth.refreshSession();
    } catch (error) {
      logSafeFailure('session-refresh', error);
      throw errorWithStatus(messageForStatus(401), 401);
    }

    const refreshedSession = refresh?.data?.session;
    if (refresh?.error || !refreshedSession?.access_token || refreshedSession.user?.id !== userId) {
      logSafeFailure('session-refresh', refresh?.error || result.error);
      throw errorWithStatus(messageForStatus(401), 401);
    }

    try {
      result = await client.functions.invoke('assistente-biblico', { body });
    } catch (error) {
      logSafeFailure('edge-invoke-after-refresh', error);
      throw new Error(messageForStatus(statusFor(error)));
    }
  }

  if (result.error) {
    const status = statusFor(result.error);
    const serverMessage = await readServerMessage(result.error);
    logSafeFailure('edge-invoke', result.error);
    throw errorWithStatus(messageForStatus(status, serverMessage), status);
  }

  return result.data;
}

export async function generateMinistryOutline(client, { tema, usuario } = {}) {
  const topic = typeof tema === 'string' ? tema.trim() : '';
  if (!topic) throw new Error('Digite um tema válido antes de gerar o esboço.');

  const mensagem = `Crie uma ministração sobre o tema: ${topic}`;
  if (mensagem.length > 8000) {
    throw new Error('O tema ficou longo demais. Resuma e tente novamente.');
  }
  if (!usuario || typeof usuario.id !== 'string' || !usuario.id) {
    throw errorWithStatus('Entre na sua conta para gerar um esboço com o Assistente Bíblico.', 401);
  }

  let conversaId;
  try {
    conversaId = await createConversation(client, usuario, topic);
    await saveMessage(client, conversaId, usuario.id, 'user', mensagem);
  } catch (error) {
    logSafeFailure('conversation-create', error);
    throw new Error('Não foi possível preparar a conversa do Assistente. Verifique sua sessão e tente novamente.');
  }

  const data = await invokeWithCurrentSession(client, { mensagem, conversaId }, usuario.id);
  if (!data?.sucesso || typeof data.mensagem !== 'string' || !data.mensagem.trim()) {
    logSafeFailure('response-contract', { code: 'INVALID_RESPONSE' });
    throw new Error('O Assistente retornou uma resposta inválida. Tente novamente.');
  }

  const resposta = data.mensagem.trim();
  try {
    await saveMessage(client, conversaId, usuario.id, 'assistant', resposta);
    const { error } = await client
      .from('assistente_conversas')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversaId)
      .eq('user_id', usuario.id);
    if (error) throw error;
  } catch (error) {
    // A falha de histórico não pode descartar um esboço que já foi gerado.
    logSafeFailure('conversation-save-response', error);
  }

  return resposta;
}
