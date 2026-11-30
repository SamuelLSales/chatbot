import { useEffect, useRef } from 'react';
import { ChatInput } from './components/ChatInput';
import { Header } from './components/Header';
import { LoadingIndicator } from './components/LoadingIndicator';
import { MessageBubble } from './components/MessageBubble';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ASSISTANT_CONFIG } from './config/assistant';
import { useChatSession } from './hooks/useChatSession';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { messages, isLoading, sendMessage, retryMessage, startNewConversation } =
    useChatSession();

  const bottomRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <div className="flex h-dvh flex-col bg-[#f6f8fc] text-slate-900 transition-colors duration-200 dark:bg-[#151821] dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onNewConversation={startNewConversation}
        hasMessages={hasMessages}
        isLoading={isLoading}
      />

      <main className="flex flex-1 flex-col overflow-y-auto">
        {!hasMessages ? (
          <div className="flex flex-1 flex-col px-4 sm:px-6">
            <WelcomeScreen onSend={sendMessage} isLoading={isLoading} />
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onRetry={retryMessage}
                isLoading={isLoading}
              />
            ))}

            {isLoading && <LoadingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {hasMessages && (
        <ChatInput onSend={sendMessage} isLoading={isLoading} variant="docked" />
      )}

      <footer className="py-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
        {ASSISTANT_CONFIG.footerText}
      </footer>
    </div>
  );
}

export default App;
