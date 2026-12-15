import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ASSISTANT_CONFIG } from '../config/assistant';
import { sendChatMessage } from '../services/chatApi';
import type {
  ChatContextFilter,
  ChatMessage,
  ConversationRecord,
} from '../types/chat';

function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildConversationTitle(firstMessage: string): string {
  const cleaned = firstMessage.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 64) return cleaned;
  return `${cleaned.slice(0, 61).trimEnd()}...`;
}

function getOrCreateActiveSessionId(): string {
  try {
    const existing = sessionStorage.getItem(ASSISTANT_CONFIG.storageKeys.sessionId);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateId('tasy-sess');
    sessionStorage.setItem(ASSISTANT_CONFIG.storageKeys.sessionId, created);
    return created;
  } catch {
    return generateId('tasy-sess');
  }
}

function loadSessionConversations(): ConversationRecord[] {
  try {
    const raw = sessionStorage.getItem(
      ASSISTANT_CONFIG.storageKeys.conversations,
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ConversationRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ConversationRecord).id === 'string' &&
        typeof (item as ConversationRecord).title === 'string' &&
        Array.isArray((item as ConversationRecord).messages),
    );
  } catch {
    return [];
  }
}

export function useChatSession(context: ChatContextFilter) {
  const [conversations, setConversations] = useState<ConversationRecord[]>(
    loadSessionConversations,
  );
  const [sessionId, setSessionId] = useState<string>(getOrCreateActiveSessionId);
  const [isLoading, setIsLoading] = useState(false);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((conv) => conv.id === sessionId) ?? null,
    [conversations, sessionId],
  );

  const messages = useMemo(
    () => activeConversation?.messages ?? [],
    [activeConversation],
  );

  // Persiste conversas apenas na aba atual do navegador (sessionStorage)
  useEffect(() => {
    try {
      sessionStorage.setItem(
        ASSISTANT_CONFIG.storageKeys.conversations,
        JSON.stringify(conversations),
      );
    } catch {
      // Ignora erro de quota
    }
  }, [conversations]);

  useEffect(() => {
    try {
      sessionStorage.setItem(ASSISTANT_CONFIG.storageKeys.sessionId, sessionId);
    } catch {
      // Ignora erro de quota
    }
  }, [sessionId]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const upsertConversationMessage = useCallback(
    (
      targetSessionId: string,
      updater: (prevMessages: ChatMessage[]) => ChatMessage[],
      meta?: { titleSeed?: string; unidade: string; setor: string },
    ) => {
      const now = new Date().toISOString();
      setConversations((prev) => {
        const existingIndex = prev.findIndex((c) => c.id === targetSessionId);
        if (existingIndex === -1) {
          const nextMessages = updater([]);
          if (nextMessages.length === 0) return prev;
          const created: ConversationRecord = {
            id: targetSessionId,
            title: buildConversationTitle(
              meta?.titleSeed ?? nextMessages[0].content,
            ),
            unidade: meta?.unidade ?? '',
            setor: meta?.setor ?? '',
            messages: nextMessages,
            createdAt: now,
            updatedAt: now,
          };
          return [created, ...prev];
        }

        const existing = prev[existingIndex];
        const updated: ConversationRecord = {
          ...existing,
          unidade: meta?.unidade ?? existing.unidade,
          setor: meta?.setor ?? existing.setor,
          messages: updater(existing.messages),
          updatedAt: now,
        };

        const rest = prev.filter((c) => c.id !== targetSessionId);
        return [updated, ...rest];
      });
    },
    [],
  );

  const executeRequest = useCallback(
    async (
      targetSessionId: string,
      promptText: string,
      replaceErrorMessageId?: string,
    ) => {
      if (inFlightRef.current || !context.unidade) return;

      inFlightRef.current = true;
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const reply = await sendChatMessage(
          targetSessionId,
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

        upsertConversationMessage(
          targetSessionId,
          (prev) => {
            if (replaceErrorMessageId) {
              return prev.map((msg) =>
                msg.id === replaceErrorMessageId ? assistantMessage : msg,
              );
            }
            return [...prev, assistantMessage];
          },
          { unidade: context.unidade, setor: context.setor },
        );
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

        upsertConversationMessage(
          targetSessionId,
          (prev) => {
            if (replaceErrorMessageId) {
              return prev.map((msg) =>
                msg.id === replaceErrorMessageId ? errorMessage : msg,
              );
            }
            return [...prev, errorMessage];
          },
          { unidade: context.unidade, setor: context.setor },
        );
      } finally {
        inFlightRef.current = false;
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    },
    [context, upsertConversationMessage],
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

      const targetSessionId = sessionId;
      upsertConversationMessage(
        targetSessionId,
        (prev) => [...prev, userMessage],
        {
          titleSeed: trimmed,
          unidade: context.unidade,
          setor: context.setor,
        },
      );

      await executeRequest(targetSessionId, trimmed);
    },
    [sessionId, context, upsertConversationMessage, executeRequest],
  );

  const retryMessage = useCallback(
    async (errorMessageId: string, promptText: string) => {
      if (inFlightRef.current) return;
      await executeRequest(sessionId, promptText, errorMessageId);
    },
    [sessionId, executeRequest],
  );

  const startNewConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsLoading(false);

    const nextSessionId = generateId('tasy-sess');
    setSessionId(nextSessionId);
  }, []);

  const selectConversation = useCallback((targetId: string) => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsLoading(false);
    setSessionId(targetId);
  }, []);

  const deleteConversation = useCallback(
    (targetId: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== targetId));
      if (targetId === sessionId) {
        abortControllerRef.current?.abort();
        inFlightRef.current = false;
        setIsLoading(false);
        setSessionId(generateId('tasy-sess'));
      }
    },
    [sessionId],
  );

  const clearHistory = useCallback(() => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsLoading(false);
    setConversations([]);
    setSessionId(generateId('tasy-sess'));
  }, []);

  return {
    sessionId,
    conversations,
    messages,
    isLoading,
    sendMessage,
    retryMessage,
    startNewConversation,
    selectConversation,
    deleteConversation,
    clearHistory,
  };
}
