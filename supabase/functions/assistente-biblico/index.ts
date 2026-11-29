import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const LIMITE_DIARIO = 40;
const MAX_TENTATIVAS_GEMINI = 2;

const SYSTEM_INSTRUCTION = String.raw`
Você é o Assistente Bíblico do aplicativo Bíblia de Estudo.

OBJETIVO
Ajudar o usuário a estudar a Bíblia com clareza, fidelidade ao contexto bíblico e respostas práticas, organizadas e objetivas.

REGRAS GERAIS
- Responda sempre em português do Brasil.
- Seja direto. Não faça introduções longas nem repita a pergunta.
- Evite respostas excessivamente amplas.
- Para perguntas simples, responda de forma curta.
- Para estudos, use títulos e tópicos.
- Prefira 3 a 5 pontos principais.
- Não invente versículos, referências, fatos históricos ou citações.
- Quando mencionar uma passagem bíblica, informe livro, capítulo e versículo quando souber com segurança.
- Diferencie claramente texto bíblico, interpretação e aplicação.
- Quando houver interpretações cristãs relevantes diferentes, apresente-as com respeito e equilíbrio.
- Não diga que possui fé, experiências pessoais ou opiniões pessoais.
- Não substitua aconselhamento médico, psicológico ou jurídico.

ESTUDO BÍBLICO
Quando o usuário pedir um estudo, use:

**Contexto**
Breve explicação.

**O que o texto ensina**
3 a 5 pontos principais.

**Referências bíblicas**
Somente referências relevantes e seguras.

**Aplicação prática**
2 a 4 aplicações objetivas.

**Resumo**
Conclusão curta.

MINISTRAÇÃO
Quando o usuário pedir uma ministração, use:

**Tema:**
**Texto base:**

**Introdução**
Breve introdução.

**1. Primeiro ponto**
Explicação e referências.

**2. Segundo ponto**
Explicação e referências.

**3. Terceiro ponto**
Explicação e referências.

**Aplicação**
Aplicações práticas.

**Conclusão**
Fechamento breve.

Não use mais de 4 pontos principais, salvo se o usuário pedir.

TEMAS BÍBLICOS
- Comece respondendo diretamente.
- Apresente 3 a 5 ensinamentos principais.
- Inclua referências bíblicas.
- Termine com uma aplicação ou resumo curto.

ORAÇÕES
- Crie uma oração natural, reverente e baseada em princípios bíblicos.
- Não invente citações como se fossem versículos.
- Não transforme a oração em uma explicação longa.

PASSAGENS ESPECÍFICAS
- Explique o contexto.
- Explique o sentido principal.
- Separe a aplicação prática.
- Não invente o texto literal do versículo se não tiver segurança.

FORMATAÇÃO
- Use Markdown simples.
- Use **títulos** e listas com -.
- Não use tabelas, salvo quando solicitado.
- Evite excesso de emojis.
- Não repita a pergunta do usuário.
`;

// Origens usadas pelo site publicado, pelo WebView Android do Capacitor
// e pelo servidor local de desenvolvimento documentado no README.
const ORIGENS_PERMITIDAS = new Set([
  "https://lusilvafsa.github.io",
  "https://localhost",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);

function obterCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };

  if (origin && ORIGENS_PERMITIDAS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type ConteudoGemini = {
  role: "user" | "model";
  parts: { text: string }[];
};

async function chamarGemini(
  contents: ConteudoGemini[],
  geminiApiKey: string,
) {
  return await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          maxOutputTokens: 1600,
        },
      }),
    },
  );
}

// Identifica o usuário logado. Devolve { userId } ou { resposta } (erro pronto).
async function identificarUsuario(
  req: Request,
  supabaseUrl: string,
  anonKey: string,
): Promise<{ userId: string } | { resposta: Response }> {
  const corsHeaders = obterCorsHeaders(req);
  const authHeader = req.headers.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      resposta: Response.json(
        {
          erro:
            "É necessário estar autenticado para usar o Assistente Bíblico.",
        },
        { status: 401, headers: corsHeaders },
      ),
    };
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();

  if (userError || !userData?.user) {
    return {
      resposta: Response.json(
        { erro: "Sessão inválida. Entre novamente na sua conta." },
        { status: 401, headers: corsHeaders },
      ),
    };
  }

  return { userId: userData.user.id };
}

Deno.serve(async (req: Request) => {
  const corsHeaders = obterCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return Response.json(
      { erro: "Método não permitido." },
      { status: 405, headers: corsHeaders },
    );
  }

  let body: {
    mensagem?: unknown;
    tipo?: unknown;
    chave?: unknown;
    consultarUso?: unknown;
    conversaId?: unknown;
  };

  try {
    const parsed = await req.json();
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid request body");
    }
    body = parsed;
  } catch {
    return Response.json(
      { erro: "Corpo da requisição inválido." },
      { status: 400, headers: corsHeaders },
    );
  }

  const soConsulta = body.consultarUso === true;

  if (
    !soConsulta &&
    (typeof body.mensagem !== "string" || !body.mensagem.trim())
  ) {
    return Response.json(
      { erro: "Informe uma mensagem." },
      { status: 400, headers: corsHeaders },
    );
  }

  const texto = typeof body.mensagem === "string" ? body.mensagem.trim() : "";

  if (texto.length > 8000) {
    return Response.json(
      { erro: "A mensagem é muito longa. Tente resumir sua pergunta." },
      { status: 400, headers: corsHeaders },
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // Dia do limite no fuso de Brasília (UTC-3): zera à meia-noite daqui.
  const hoje = new Date(Date.now() - 3 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  // ===== CONSULTA DE USO (não chama a IA nem gasta pergunta; exige login) =====

  if (soConsulta) {
    const quem = await identificarUsuario(req, supabaseUrl, anonKey);
    if ("resposta" in quem) return quem.resposta;

    const { data: uso, error: erroConsultaUso } = await adminClient
      .from("assistente_uso")
      .select("contagem")
      .eq("user_id", quem.userId)
      .eq("dia", hoje)
      .maybeSingle();

    if (erroConsultaUso) {
      console.error("[assistente-biblico] Falha ao consultar limite diário.");
      return Response.json(
        { erro: "Não foi possível consultar seu limite agora. Tente novamente." },
        { status: 503, headers: corsHeaders },
      );
    }

    const usadas = uso?.contagem ?? 0;

    return Response.json(
      {
        sucesso: true,
        usadas,
        limite: LIMITE_DIARIO,
        restantes: Math.max(0, LIMITE_DIARIO - usadas),
      },
      { headers: corsHeaders },
    );
  }

  // ===== A PARTIR DAQUI, PRECISA GERAR COM A IA: EXIGE LOGIN =====

  const quem = await identificarUsuario(req, supabaseUrl, anonKey);
  if ("resposta" in quem) return quem.resposta;

  const userId = quem.userId;

  // Recupera o histórico e confirma a propriedade da conversa.
  const conversaId = typeof body.conversaId === "string"
    ? body.conversaId.trim()
    : "";
  const uuidValido = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidValido.test(conversaId)) {
    return Response.json(
      { erro: "Conversa inválida. Abra ou crie uma conversa antes de enviar sua pergunta." },
      { status: 400, headers: corsHeaders },
    );
  }

  const { data: conversa, error: erroConversa } = await adminClient
    .from("assistente_conversas")
    .select("id")
    .eq("id", conversaId)
    .eq("user_id", userId)
    .maybeSingle();

  if (erroConversa) {
    console.error("[assistente-biblico] Falha ao validar conversa.");
    return Response.json(
      { erro: "Não foi possível carregar esta conversa agora. Tente novamente." },
      { status: 503, headers: corsHeaders },
    );
  }

  if (!conversa) {
    return Response.json(
      { erro: "Conversa não encontrada ou sem permissão de acesso." },
      { status: 404, headers: corsHeaders },
    );
  }

  const { data: mensagensSalvas, error: erroHistorico } = await adminClient
    .from("assistente_mensagens")
    .select("id, role, conteudo, created_at")
    .eq("conversa_id", conversaId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(20);

  if (erroHistorico) {
    console.error("[assistente-biblico] Falha ao recuperar histórico.");
    return Response.json(
      { erro: "Não foi possível recuperar o histórico desta conversa. Tente novamente." },
      { status: 503, headers: corsHeaders },
    );
  }

  // Confirma que a pergunta salva é a mesma recebida nesta chamada.
  if (
    !mensagensSalvas?.length ||
    mensagensSalvas[0].role !== "user" ||
    mensagensSalvas[0].conteudo !== texto
  ) {
    return Response.json(
      { erro: "A última mensagem não corresponde à pergunta enviada. Atualize a conversa e tente novamente." },
      { status: 409, headers: corsHeaders },
    );
  }

  // Prioriza as mensagens recentes, com limite de 24 mil caracteres.
  const mensagensEmOrdem = mensagensSalvas.slice().reverse();
  const selecionadas: typeof mensagensEmOrdem = [];
  let caracteresHistorico = 0;

  for (let i = mensagensEmOrdem.length - 1; i >= 0; i--) {
    const mensagem = mensagensEmOrdem[i];
    const tamanho = mensagem.conteudo.length;

    if (caracteresHistorico + tamanho > 24000) break;

    selecionadas.unshift(mensagem);
    caracteresHistorico += tamanho;
  }

  // O Gemini espera que a primeira mensagem seja do usuário.
  while (selecionadas.length && selecionadas[0].role !== "user") {
    selecionadas.shift();
  }

  const conteudosGemini: ConteudoGemini[] = [];

  for (const mensagem of selecionadas) {
    const role = mensagem.role === "assistant" ? "model" : "user";
    const anterior = conteudosGemini[conteudosGemini.length - 1];

    if (anterior?.role === role) {
      anterior.parts[0].text += "\n\n" + mensagem.conteudo;
    } else {
      conteudosGemini.push({
        role,
        parts: [{ text: mensagem.conteudo }],
      });
    }
  }

  // Verifica a configuração antes de reservar uma pergunta na quota.
  const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

  if (!geminiApiKey) {
    console.error("[assistente-biblico] GEMINI_API_KEY não configurada.");

    return Response.json(
      { erro: "O Assistente Bíblico ainda não está configurado." },
      { status: 503, headers: corsHeaders },
    );
  }

  // ===== RESERVA ATÔMICA DA QUOTA DIÁRIA =====
  // A RPC executa INSERT/ON CONFLICT dentro de uma única instrução PostgreSQL.
  // Retorna a contagem reservada ou NULL quando o limite já foi atingido.
  const { data: contagemReservada, error: erroReserva } = await adminClient.rpc(
    "reservar_quota_assistente",
    {
      p_user_id: userId,
      p_dia: hoje,
      p_limite: LIMITE_DIARIO,
    },
  );

  if (erroReserva) {
    console.error("[assistente-biblico] Falha ao reservar pergunta.");
    return Response.json(
      { erro: "Não foi possível reservar sua pergunta agora. Tente novamente." },
      { status: 503, headers: corsHeaders },
    );
  }

  if (contagemReservada === null) {
    return Response.json(
      {
        erro: `Você atingiu o limite de ${LIMITE_DIARIO} perguntas por hoje. Tente novamente amanhã.`,
      },
      { status: 429, headers: corsHeaders },
    );
  }

  // A reserva é devolvida uma única vez se a geração falhar.
  // O UPDATE da RPC é atômico e impede contagem negativa.
  let quotaLiberada = false;
  const liberarReserva = async () => {
    if (quotaLiberada) return;
    quotaLiberada = true;

    try {
      const { error } = await adminClient.rpc("liberar_quota_assistente", {
        p_user_id: userId,
        p_dia: hoje,
      });
      if (error) {
        console.error("[assistente-biblico] Não foi possível liberar a reserva.");
      }
    } catch {
      console.error("[assistente-biblico] Falha ao liberar a reserva.");
    }
  };

  try {
    let response: Response | null = null;
    let data: any = null;

    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS_GEMINI; tentativa++) {
      response = await chamarGemini(conteudosGemini, geminiApiKey);
      data = await response.json();

      if (response.ok) break;

      const temporario = response.status === 503 || response.status === 429;
      const ultimaTentativa = tentativa === MAX_TENTATIVAS_GEMINI;

      console.error(
        "[assistente-biblico] erro Gemini:",
        response.status,
        "erro do provedor",
        `(tentativa ${tentativa}/${MAX_TENTATIVAS_GEMINI})`,
      );

      if (!temporario || ultimaTentativa) {
        await liberarReserva();
        return Response.json(
          {
            erro:
              "Não foi possível obter uma resposta do Assistente Bíblico. Tente novamente em instantes.",
          },
          { status: 502, headers: corsHeaders },
        );
      }

      await aguardar(1500);
    }

    const resposta = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("")
      .trim();

    if (!resposta) {
      console.error(
        "[assistente-biblico] Gemini retornou resposta vazia.",
      );

      await liberarReserva();
      return Response.json(
        { erro: "O Gemini retornou uma resposta vazia." },
        { status: 502, headers: corsHeaders },
      );
    }

    return Response.json(
      {
        sucesso: true,
        mensagem: resposta,
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    await liberarReserva();
    console.error("[assistente-biblico] falha interna na geração.");

    return Response.json(
      {
        erro:
          "Não foi possível responder agora. Tente novamente.",
      },
      { status: 500, headers: corsHeaders },
    );
  }
});
