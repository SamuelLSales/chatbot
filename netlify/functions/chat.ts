const MIN_TIMEOUT_MS = 3_000;
const MAX_MESSAGE_LENGTH = 10_000;
const MAX_SESSION_ID_LENGTH = 200;
const MAX_FILTER_LENGTH = 200;

interface ChatRequestPayload {
  sessionId?: unknown;
  message?: unknown;
  unidade?: unknown;
  setor?: unknown;
}

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

/**
 * Timeout opcional em ms. Se N8N_TIMEOUT_MS estiver vazio ou <= 0,
 * retorna null (sem timeout artificial no proxy).
 */
function getTimeoutMs(): number | null {
  const raw = process.env.N8N_TIMEOUT_MS?.trim();
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.max(parsed, MIN_TIMEOUT_MS);
}

/**
 * Extrai o texto de resposta de múltiplos formatos comuns retornados por
 * fluxos de AI Agent e Webhook no n8n (output, reply, text, message, array, etc.).
 */
function extractReply(payload: unknown, depth = 0): string | null {
  if (depth > 4 || payload === null || payload === undefined) {
    return null;
  }

  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const extracted = extractReply(item, depth + 1);
      if (extracted) return extracted;
    }
    return null;
  }

  if (typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const candidateKeys = [
      'output',
      'reply',
      'text',
      'message',
      'response',
      'answer',
      'content',
    ];

    for (const key of candidateKeys) {
      if (key in record) {
        const extracted = extractReply(record[key], depth + 1);
        if (extracted) return extracted;
      }
    }

    // Suporte a envelopes comuns do n8n (ex.: { json: { output: "..." } } ou { data: ... })
    const wrapperKeys = ['json', 'data', 'body', 'result'];
    for (const key of wrapperKeys) {
      if (key in record) {
        const extracted = extractReply(record[key], depth + 1);
        if (extracted) return extracted;
      }
    }
  }

  return null;
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      { error: 'Método não permitido. Utilize POST para enviar mensagens.' },
      405,
    );
  }

  const webhookUrl = process.env.N8N_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    console.error('[chat-proxy] Variável de ambiente N8N_WEBHOOK_URL não configurada.');
    return jsonResponse(
      {
        error:
          'Serviço indisponível: o endpoint do assistente não está configurado no servidor.',
      },
      500,
    );
  }

  try {
    const parsedUrl = new URL(webhookUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw new Error('Protocolo inválido');
    }
  } catch {
    console.error('[chat-proxy] N8N_WEBHOOK_URL inválida.');
    return jsonResponse(
      { error: 'Serviço indisponível: configuração de destino inválida no servidor.' },
      500,
    );
  }

  let body: ChatRequestPayload;
  try {
    body = (await request.json()) as ChatRequestPayload;
  } catch {
    return jsonResponse(
      { error: 'Requisição inválida: o corpo precisa estar em formato JSON.' },
      400,
    );
  }

  const sessionId =
    typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
  const message =
    typeof body.message === 'string' ? body.message.trim() : '';

  if (
    body.unidade !== undefined &&
    body.unidade !== null &&
    typeof body.unidade !== 'string'
  ) {
    return jsonResponse(
      { error: 'O campo unidade deve ser uma string.' },
      400,
    );
  }

  if (
    body.setor !== undefined &&
    body.setor !== null &&
    typeof body.setor !== 'string'
  ) {
    return jsonResponse(
      { error: 'O campo setor deve ser uma string.' },
      400,
    );
  }

  const unidade =
    typeof body.unidade === 'string' ? body.unidade.trim() : '';
  const setor = typeof body.setor === 'string' ? body.setor.trim() : '';

  if (unidade.length > MAX_FILTER_LENGTH || setor.length > MAX_FILTER_LENGTH) {
    return jsonResponse(
      { error: 'Os filtros de unidade ou setor excedem o tamanho permitido.' },
      400,
    );
  }

  if (!sessionId || sessionId.length > MAX_SESSION_ID_LENGTH) {
    return jsonResponse(
      { error: 'Identificador de sessão inválido ou ausente.' },
      400,
    );
  }

  if (!message) {
    return jsonResponse(
      { error: 'Digite uma mensagem antes de enviar.' },
      400,
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(
      {
        error: `A mensagem excede o limite de ${MAX_MESSAGE_LENGTH} caracteres.`,
      },
      400,
    );
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain;q=0.9',
    Connection: 'close',
  };

  const webhookSecret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (webhookSecret) {
    headers['x-webhook-secret'] = webhookSecret;
  }

  const timeoutMs = getTimeoutMs();
  const controller = timeoutMs ? new AbortController() : null;
  const timeoutId =
    timeoutMs && controller
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;
  const startedAt = Date.now();

  try {
    const n8nResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        sessionId,
        chatInput: message,
        unidade,
        setor,
      }),
      signal: controller?.signal,
    });

    const rawText = await n8nResponse.text();
    console.info(
      `[chat-proxy] n8n respondeu HTTP ${n8nResponse.status} em ${Date.now() - startedAt}ms.`,
    );

    if (!n8nResponse.ok) {
      console.error(
        `[chat-proxy] Erro HTTP ${n8nResponse.status} retornado pelo n8n.`,
      );

      if (n8nResponse.status === 401 || n8nResponse.status === 403) {
        return jsonResponse(
          {
            error:
              'Falha de autenticação ao comunicar com o assistente. Contate o suporte técnico.',
          },
          502,
        );
      }

      if (n8nResponse.status === 429) {
        return jsonResponse(
          {
            error:
              'O assistente está recebendo muitas solicitações no momento. Aguarde alguns instantes e tente novamente.',
          },
          429,
        );
      }

      return jsonResponse(
        {
          error:
            'Não foi possível obter resposta do assistente no momento. Tente novamente em instantes.',
        },
        502,
      );
    }

    let parsedPayload: unknown = rawText;
    if (rawText.trim().length > 0) {
      try {
        parsedPayload = JSON.parse(rawText);
      } catch {
        // Mantém como texto simples caso o n8n responda em text/plain
        parsedPayload = rawText;
      }
    }

    const reply = extractReply(parsedPayload);
    if (!reply) {
      console.error('[chat-proxy] Resposta do n8n sem conteúdo reconhecível.');
      return jsonResponse(
        {
          error:
            'O assistente retornou uma resposta vazia ou em formato inesperado. Tente reformular sua pergunta.',
        },
        502,
      );
    }

    return jsonResponse({ reply }, 200);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error(`[chat-proxy] Timeout após ${timeoutMs}ms aguardando o n8n.`);
      return jsonResponse(
        {
          error:
            'A consulta demorou mais do que o esperado. Tente novamente em alguns segundos.',
        },
        504,
      );
    }

    console.error('[chat-proxy] Erro de rede ao conectar com o n8n:', error);
    return jsonResponse(
      {
        error:
          'Não foi possível conectar ao servidor do assistente. Verifique sua conexão ou tente novamente mais tarde.',
      },
      503,
    );
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

