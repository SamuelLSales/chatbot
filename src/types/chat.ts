export type MessageRole = 'user' | 'assistant';

export type MessageStatus = 'sent' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  status?: MessageStatus;
  /** Mensagem original do usuário usada para permitir "Tentar novamente" em caso de erro */
  retryPrompt?: string;
}

export interface ChatApiSuccessResponse {
  reply: string;
}

export interface ChatApiErrorResponse {
  error?: string;
}

export interface ChatContextFilter {
  unidade: string;
  setor: string;
}

export type ThemeMode = 'light' | 'dark';

