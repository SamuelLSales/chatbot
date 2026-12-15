import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChatInput } from './components/ChatInput';
import { FhemigoOnboarding } from './components/FhemigoOnboarding';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { LoadingIndicator } from './components/LoadingIndicator';
import { MessageBubble } from './components/MessageBubble';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ASSISTANT_CONFIG } from './config/assistant';
import { useChatSession } from './hooks/useChatSession';
import { useContextFilter } from './hooks/useContextFilter';
import { useTheme } from './hooks/useTheme';
import type { ConversationRecord } from './types/chat';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { unidade, setor, availableSectors, setUnidade, setSetor, setContext } =
    useContextFilter();

  const [isContextConfirmed, setIsContextConfirmed] = useState<boolean>(() =>
    Boolean(unidade),
  );
  // Aberta por padrão no desktop (>= 768px) e recolhida no mobile
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  const contextFilter = useMemo(
    () => ({ unidade, setor }),
    [unidade, setor],
  );

  const {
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
  } = useChatSession(contextFilter);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const handleGoHome = useCallback(() => {
    startNewConversation();
    setUnidade('');
    setIsContextConfirmed(false);
  }, [startNewConversation, setUnidade]);

  const handleOpenContextPicker = useCallback(() => {
    setUnidade('');
    setIsContextConfirmed(false);
  }, [setUnidade]);

  const handleSelectUnidade = useCallback(
    (nextUnit: string) => {
      setUnidade(nextUnit);
      setIsContextConfirmed(false);
    },
    [setUnidade],
  );

  const handleBackToUnits = useCallback(() => {
    setUnidade('');
    setIsContextConfirmed(false);
  }, [setUnidade]);

  const handleConfirmContext = useCallback(() => {
    if (!unidade) return;
    setIsContextConfirmed(true);
  }, [unidade]);

  const handleSelectConversation = useCallback(
    (conv: ConversationRecord) => {
      if (conv.unidade) {
        setContext(conv.unidade, conv.setor);
        setIsContextConfirmed(true);
      }
      selectConversation(conv.id);
    },
    [setContext, selectConversation],
  );

  const handleRetryMessage = useCallback(
    (messageId: string, prompt: string) => {
      if (!unidade) {
        setIsContextConfirmed(false);
        return;
      }
      void retryMessage(messageId, prompt);
    },
    [unidade, retryMessage],
  );

  // Sincroniza título da página e paleta configurável em src/config/assistant.ts
  useEffect(() => {
    document.title = ASSISTANT_CONFIG.pageTitle;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.style.setProperty('--brand-primary', ASSISTANT_CONFIG.theme.primaryDark);
      root.style.setProperty(
        '--brand-primary-hover',
        ASSISTANT_CONFIG.theme.primaryDarkHover,
      );
      root.style.setProperty('--brand-on-primary', '#151821');
    } else {
      root.style.setProperty('--brand-primary', ASSISTANT_CONFIG.theme.primary);
      root.style.setProperty(
        '--brand-primary-hover',
        ASSISTANT_CONFIG.theme.primaryHover,
      );
      root.style.setProperty(
        '--brand-primary-soft',
        ASSISTANT_CONFIG.theme.primarySoft,
      );
      root.style.setProperty('--brand-on-primary', '#ffffff');
    }
    root.style.setProperty('--brand-accent', ASSISTANT_CONFIG.theme.accent);
  }, [theme]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const hasMessages = messages.length > 0;
  const showOnboarding = !unidade || !isContextConfirmed;

  return (
    <div className="flex h-dvh overflow-hidden bg-[#f6f8fc] text-slate-900 transition-colors duration-200 dark:bg-[#151821] dark:text-slate-100">
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        conversations={conversations}
        activeSessionId={sessionId}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={deleteConversation}
        onClearHistory={clearHistory}
        onNewConversation={startNewConversation}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          onNewConversation={startNewConversation}
          onGoHome={handleGoHome}
          hasMessages={hasMessages}
          isLoading={isLoading}
          unidade={unidade}
          setor={setor}
          showContextBadge={!showOnboarding && hasMessages}
          onChangeContext={handleOpenContextPicker}
          isHistoryOpen={isHistoryOpen}
          onToggleHistory={() => setIsHistoryOpen((prev) => !prev)}
        />

        <main className="flex flex-1 flex-col overflow-y-auto">
          {showOnboarding ? (
            <div className="flex flex-1 flex-col px-4 sm:px-6">
              <FhemigoOnboarding
                unidade={unidade}
                setor={setor}
                availableSectors={availableSectors}
                onSelectUnidade={handleSelectUnidade}
                onChangeSetor={setSetor}
                onBackToUnits={handleBackToUnits}
                onConfirm={handleConfirmContext}
              />
            </div>
          ) : !hasMessages ? (
            <div className="flex flex-1 flex-col px-4 sm:px-6">
              <WelcomeScreen
                unidade={unidade}
                setor={setor}
                onSend={sendMessage}
                onChangeContext={handleOpenContextPicker}
                isLoading={isLoading}
              />
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRetry={handleRetryMessage}
                  isLoading={isLoading}
                />
              ))}

              {isLoading && <LoadingIndicator />}
              <div ref={bottomRef} />
            </div>
          )}
        </main>

        {!showOnboarding && hasMessages && (
          <ChatInput
            onSend={sendMessage}
            isLoading={isLoading}
            isUnitSelected={Boolean(unidade)}
            variant="docked"
          />
        )}

        <footer className="py-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
          {ASSISTANT_CONFIG.footerText}
        </footer>
      </div>
    </div>
  );
}

export default App;
