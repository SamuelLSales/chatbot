import { useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw, User } from 'lucide-react';
import type { ChatMessage } from '../types/chat';
import { FhemigoMascot } from './FhemigoMascot';
import { MarkdownRenderer } from './MarkdownRenderer';

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: (messageId: string, prompt: string) => void;
  isLoading: boolean;
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function MessageBubble({
  message,
  onRetry,
  isLoading,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = message.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="flex max-w-[85%] flex-col items-end sm:max-w-[75%]">
          <div
            className="rounded-2xl rounded-tr-sm px-4 py-3 text-[0.94rem] leading-relaxed shadow-xs"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <p className="whitespace-pre-wrap break-words font-medium">
              {message.content}
            </p>
          </div>
          <span className="mt-1 px-1 text-[11px] text-slate-400 dark:text-slate-500">
            {formatTime(message.timestamp)}
          </span>
        </div>

        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 dark:border-[#2c3345] dark:bg-[#1e2330] dark:text-slate-300"
          aria-hidden="true"
        >
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      {isError ? (
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/80 dark:text-red-400"
          aria-hidden="true"
        >
          <AlertCircle className="h-4 w-4" />
        </div>
      ) : (
        <FhemigoMascot variant="avatar" />
      )}

      <div className="min-w-0 flex-1 max-w-[90%] sm:max-w-[84%]">
        <div
          className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 shadow-xs ${
            isError
              ? 'border-red-200 bg-red-50/90 text-red-900 dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-200'
              : 'border-slate-200/90 bg-white text-slate-800 dark:border-[#272d3d] dark:bg-[#1c212e] dark:text-slate-100'
          }`}
        >
          {isError ? (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed">{message.content}</p>
              {message.retryPrompt && onRetry && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onRetry(message.id, message.retryPrompt!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/80 dark:bg-red-950/60 dark:text-red-200 dark:hover:bg-red-900/60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Tentar novamente</span>
                </button>
              )}
            </div>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        <div className="mt-1.5 flex items-center gap-3 px-1">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {formatTime(message.timestamp)}
          </span>

          {!isError && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#23293a] dark:hover:text-slate-200"
              title="Copiar resposta"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span className="text-teal-700 dark:text-teal-400">
                    Copiado
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
