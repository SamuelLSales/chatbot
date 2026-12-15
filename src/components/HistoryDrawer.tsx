import { useEffect } from 'react';
import {
  Building2,
  Clock,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { ConversationRecord } from '../types/chat';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ConversationRecord[];
  activeSessionId: string;
  onSelectConversation: (conversation: ConversationRecord) => void;
  onDeleteConversation: (id: string) => void;
  onClearHistory: () => void;
  onNewConversation: () => void;
}

function formatShortTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function HistoryDrawer({
  isOpen,
  onClose,
  conversations,
  activeSessionId,
  onSelectConversation,
  onDeleteConversation,
  onClearHistory,
  onNewConversation,
}: HistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Histórico de conversas da sessão"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity dark:bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer lateral */}
      <aside className="relative z-10 flex h-full w-full max-w-xs flex-col border-r border-slate-200/90 bg-[#f6f8fc] shadow-2xl sm:max-w-sm dark:border-[#272d3d] dark:bg-[#151821]">
        {/* Cabeçalho da gaveta */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3.5 dark:border-[#232836]">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--brand-primary)]" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Histórico da sessão
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar histórico"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#23293a] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Botão Nova conversa */}
        <div className="p-3">
          <button
            type="button"
            onClick={() => {
              onNewConversation();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-xs transition hover:brightness-105 sm:text-[13px]"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Nova conversa</span>
          </button>
        </div>

        {/* Lista de conversas */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-200/70 text-slate-400 dark:bg-[#1c212e] dark:text-slate-500">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Nenhuma conversa nesta sessão
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                Suas conversas aparecerão aqui enquanto esta aba estiver aberta.
              </p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {conversations.map((conv) => {
                const isActive = conv.id === activeSessionId;
                return (
                  <li key={conv.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv);
                        onClose();
                      }}
                      className={`flex w-full flex-col gap-1.5 rounded-xl border px-3 py-2.5 pr-9 text-left transition ${
                        isActive
                          ? 'border-[var(--brand-primary)]/50 bg-white shadow-xs dark:border-[#93b4f5]/50 dark:bg-[#1e2330]'
                          : 'border-transparent bg-transparent hover:border-slate-200/80 hover:bg-white/80 dark:hover:border-[#272d3d] dark:hover:bg-[#1b202c]'
                      }`}
                    >
                      <span className="line-clamp-2 text-xs font-medium leading-snug text-slate-800 dark:text-slate-100">
                        {conv.title}
                      </span>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                        <span className="flex min-w-0 items-center gap-1 truncate">
                          <Building2 className="h-3 w-3 shrink-0 text-[var(--brand-primary)]" />
                          <span className="truncate">
                            {conv.unidade || 'Sem unidade'}
                            {conv.setor ? ` · ${conv.setor}` : ''}
                          </span>
                        </span>
                        <span className="shrink-0">
                          {formatShortTime(conv.updatedAt)}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      aria-label="Excluir conversa"
                      title="Excluir conversa"
                      className="absolute top-2.5 right-2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé da gaveta */}
        <div className="border-t border-slate-200/80 px-4 py-3 dark:border-[#232836]">
          {conversations.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Limpar histórico</span>
            </button>
          )}

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
            <span>Apaga automaticamente ao fechar a aba</span>
          </p>
        </div>
      </aside>
    </div>
  );
}
