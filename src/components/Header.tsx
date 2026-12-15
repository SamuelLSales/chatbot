import { Building2, History, Moon, Plus, Sun } from 'lucide-react';
import { ASSISTANT_CONFIG } from '../config/assistant';
import type { ThemeMode } from '../types/chat';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNewConversation: () => void;
  hasMessages: boolean;
  isLoading: boolean;
  unidade: string;
  setor: string;
  showContextBadge: boolean;
  onChangeContext: () => void;
  historyCount: number;
  onOpenHistory: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  onNewConversation,
  hasMessages,
  isLoading,
  unidade,
  setor,
  showContextBadge,
  onChangeContext,
  historyCount,
  onOpenHistory,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-[#f6f8fc]/90 backdrop-blur-md dark:border-[#232836] dark:bg-[#151821]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-[#3c445a] dark:hover:bg-[#232837] dark:hover:text-white"
            aria-label="Abrir histórico da sessão"
            title="Histórico da sessão"
          >
            <History className="h-4 w-4" />
            {historyCount > 0 && (
              <span
                className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                }}
              >
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={hasMessages ? onNewConversation : undefined}
            className={`flex min-w-0 items-center gap-2.5 text-left ${
              hasMessages ? 'cursor-pointer' : 'cursor-default'
            }`}
            title={hasMessages ? 'Voltar ao início (Nova conversa)' : undefined}
          >
            <img
              src={ASSISTANT_CONFIG.mascotSrc}
              alt={ASSISTANT_CONFIG.name}
              draggable={false}
              className="h-8 w-8 shrink-0 object-contain drop-shadow-xs transition-transform duration-200 hover:scale-110"
            />

            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {ASSISTANT_CONFIG.name}
              </span>
              <span
                className="hidden h-3.5 w-px bg-slate-300 sm:inline-block dark:bg-[#2f3546]"
                aria-hidden="true"
              />
              <span className="hidden truncate text-xs font-medium text-slate-500 sm:inline-block dark:text-slate-400">
                {ASSISTANT_CONFIG.subtitle}
              </span>
            </div>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showContextBadge && unidade && (
            <button
              type="button"
              onClick={onChangeContext}
              disabled={isLoading}
              className="hidden max-w-[260px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50 md:inline-flex dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-200 dark:hover:border-[#93b4f5]/60 dark:hover:bg-[#232837]"
              title={`${unidade}${setor ? ` · ${setor}` : ' · Todos os setores'} (clique para alterar)`}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
              <span className="truncate">
                {unidade}
                {setor ? ` · ${setor}` : ''}
              </span>
            </button>
          )}

          {hasMessages && (
            <button
              type="button"
              onClick={onNewConversation}
              disabled={isLoading && !hasMessages}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-200 dark:hover:border-[#3c445a] dark:hover:bg-[#232837]"
              title="Iniciar nova conversa"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Nova conversa</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-[#3c445a] dark:hover:bg-[#232837] dark:hover:text-white"
            aria-label={
              theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'
            }
            title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Claro</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Escuro</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
