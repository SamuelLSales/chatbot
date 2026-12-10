import { ASSISTANT_CONFIG } from '../config/assistant';
import type {
  ChatApiErrorResponse,
  ChatApiSuccessResponse,
  ChatContextFilter,
} from '../types/chat';

export class ChatApiError extends Error {
  public readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
  }
}

export async function sendChatMessage(
  sessionId: string,
  message: string,
  context: ChatContextFilter,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;

  try {
    response = await fetch(ASSISTANT_CONFIG.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        message,
        unidade: context.unidade,
        setor: context.setor,
      }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ChatApiError('Solicitação cancelada.');
    }
    throw new ChatApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão com a internet e tente novamente.',
    );
  }

  let data: ChatApiSuccessResponse & ChatApiErrorResponse;
  try {
    data = (await response.json()) as ChatApiSuccessResponse & ChatApiErrorResponse;
  } catch {
    if (!response.ok) {
      throw new ChatApiError(
        `Erro inesperado do servidor (HTTP ${response.status}). Tente novamente.`,
        response.status,
      );
    }
    throw new ChatApiError(
      'Resposta inválida recebida do servidor. Tente novamente.',
      response.status,
    );
  }

  if (!response.ok) {
    throw new ChatApiError(
      data.error ||
        `Não foi possível processar sua solicitação (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (typeof data.reply !== 'string' || !data.reply.trim()) {
    throw new ChatApiError(
      'O assistente não retornou conteúdo para esta pergunta. Tente novamente.',
      response.status,
    );
  }

  return data.reply;
}

