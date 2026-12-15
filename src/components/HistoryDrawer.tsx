import { useEffect } from 'react';
import {
  Building2,
  MessageSquare,
  PanelLeftClose,
  Plus,
  ShieldCheck,
  Trash2,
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
      if (event.key === 'Escape' && window.innerWidth < 768) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectItem = (conv: ConversationRecord) => {
    onSelectConversation(conv);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleNewChat = () => {
    onNewConversation();
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const sidebarBody = (
    <div className="flex h-full w-64 flex-col border-r border-slate-200/80 bg-[#eef2f8]/90 dark:border-[#222736] dark:bg-[#11141c]">
      {/* Topo da barra lateral */}
      <div className="flex h-14 items-center justify-between gap-2 border-b border-slate-200/80 px-3 dark:border-[#222736]">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-2xs transition hover:brightness-105"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Nova conversa</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Recolher barra de histórico"
          title="Recolher barra"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#1e2330] dark:hover:text-white"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Rótulo da seção */}
      <div className="px-3.5 pt-3 pb-1.5">
        <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
          Conversas
        </span>
      </div>

      {/* Lista de conversas */}
      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
            <MessageSquare className="mb-2 h-5 w-5 text-slate-300 dark:text-slate-600" />
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Suas conversas desta sessão aparecerão aqui.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeSessionId;
              return (
                <li key={conv.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => handleSelectItem(conv)}
                    className={`flex w-full flex-col gap-1 rounded-xl px-3 py-2 pr-8 text-left transition ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/90 dark:bg-[#1d2230] dark:text-white dark:ring-[#2e3547]'
                        : 'text-slate-700 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-[#181c27]'
                    }`}
                  >
                    <span className="line-clamp-2 text-xs font-medium leading-snug">
                      {conv.title}
                    </span>

                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <Building2 className="h-2.5 w-2.5 shrink-0 text-[var(--brand-primary)]" />
                        <span className="truncate">
                          {conv.unidade || 'Sem unidade'}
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
                    className="absolute top-2 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Rodapé da barra lateral */}
      <div className="border-t border-slate-200/80 px-3 py-2.5 dark:border-[#222736]">
        {conversations.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-[#2a3040] dark:bg-[#191d28] dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          >
            <Trash2 className="h-3 w-3" />
            <span>Limpar histórico</span>
          </button>
        )}

        <p className="flex items-center justify-center gap-1 text-center text-[10px] text-slate-400 dark:text-slate-500">
          <ShieldCheck className="h-3 w-3 shrink-0 text-teal-600 dark:text-teal-400" />
          <span>Apaga ao fechar a aba</span>
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: barra lateral fixa recolhível com animação fluida */}
      <aside
        aria-label="Histórico de conversas"
        aria-hidden={!isOpen}
        className={`hidden shrink-0 overflow-hidden transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] md:block ${
          isOpen ? 'w-64' : 'w-0'
        }`}
      >
        <div
          className={`h-full w-64 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen
              ? 'translate-x-0 opacity-100'
              : 'pointer-events-none -translate-x-6 opacity-0'
          }`}
        >
          {sidebarBody}
        </div>
      </aside>

      {/* Mobile: gaveta sobreposta com slide-in/slide-out suave */}
      <div
        className={`fixed inset-0 z-40 flex transition-opacity duration-350 ease-out md:hidden ${
          isOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-label="Histórico de conversas"
      >
        <div
          className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] dark:bg-black/60"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={`relative z-10 h-full shadow-2xl transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarBody}
        </aside>
      </div>
    </>
  );
}
