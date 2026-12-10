import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSISTANT_CONFIG } from '../config/assistant';
import { sendChatMessage } from '../services/chatApi';
import type { ChatContextFilter, ChatMessage } from '../types/chat';

function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(ASSISTANT_CONFIG.storageKeys.sessionId);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateId('tasy-sess');
    localStorage.setItem(ASSISTANT_CONFIG.storageKeys.sessionId, created);
    return created;
  } catch {
    return generateId('tasy-sess');
  }
}

function loadStoredMessages(sessionId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(
      `${ASSISTANT_CONFIG.storageKeys.messages}:${sessionId}`,
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatMessage =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ChatMessage).id === 'string' &&
        typeof (item as ChatMessage).content === 'string' &&
        ((item as ChatMessage).role === 'user' ||
          (item as ChatMessage).role === 'assistant'),
    );
  } catch {
    return [];
  }
}

export function useChatSession(context: ChatContextFilter) {
  const [sessionId, setSessionId] = useState<string>(getOrCreateSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadStoredMessages(sessionId),
  );
  const [isLoading, setIsLoading] = useState(false);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        `${ASSISTANT_CONFIG.storageKeys.messages}:${sessionId}`,
        JSON.stringify(messages),
      );
    } catch {
      // Ignora erro de quota
    }
  }, [messages, sessionId]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const executeRequest = useCallback(
    async (promptText: string, replaceErrorMessageId?: string) => {
      if (inFlightRef.current || !context.unidade) return;

      inFlightRef.current = true;
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const reply = await sendChatMessage(
          sessionId,
          promptText,
          context,
          controller.signal,
        );

        const assistantMessage: ChatMessage = {
          id: generateId('msg'),
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
          status: 'sent',
        };

        setMessages((prev) => {
          if (replaceErrorMessageId) {
            return prev.map((msg) =>
              msg.id === replaceErrorMessageId ? assistantMessage : msg,
            );
          }
          return [...prev, assistantMessage];
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const errorMessageText =
          error instanceof Error
            ? error.message
            : 'Ocorreu um erro inesperado ao consultar o assistente.';

        const errorMessage: ChatMessage = {
          id: replaceErrorMessageId ?? generateId('err'),
          role: 'assistant',
          content: errorMessageText,
          timestamp: new Date().toISOString(),
          status: 'error',
          retryPrompt: promptText,
        };

        setMessages((prev) => {
          if (replaceErrorMessageId) {
            return prev.map((msg) =>
              msg.id === replaceErrorMessageId ? errorMessage : msg,
            );
          }
          return [...prev, errorMessage];
        });
      } finally {
        inFlightRef.current = false;
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    },
    [sessionId, context],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || inFlightRef.current || !context.unidade) return;

      const userMessage: ChatMessage = {
        id: generateId('msg'),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
        status: 'sent',
      };

      setMessages((prev) => [...prev, userMessage]);
      await executeRequest(trimmed);
    },
    [executeRequest, context.unidade],
  );

  const retryMessage = useCallback(
    async (errorMessageId: string, promptText: string) => {
      if (inFlightRef.current) return;
      await executeRequest(promptText, errorMessageId);
    },
    [executeRequest],
  );

  const startNewConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsLoading(false);

    try {
      localStorage.removeItem(
        `${ASSISTANT_CONFIG.storageKeys.messages}:${sessionId}`,
      );
    } catch {
      // Ignora erro de storage
    }

    const nextSessionId = generateId('tasy-sess');
    try {
      localStorage.setItem(ASSISTANT_CONFIG.storageKeys.sessionId, nextSessionId);
    } catch {
      // Ignora erro de storage
    }

    setSessionId(nextSessionId);
    setMessages([]);
  }, [sessionId]);

  return {
    sessionId,
    messages,
    isLoading,
    sendMessage,
    retryMessage,
    startNewConversation,
  };
}

