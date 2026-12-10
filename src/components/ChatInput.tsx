import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { ASSISTANT_CONFIG } from '../config/assistant';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  isUnitSelected: boolean;
  onRequireUnit?: () => void;
  variant?: 'hero' | 'docked';
}

export function ChatInput({
  onSend,
  isLoading,
  isUnitSelected,
  onRequireUnit,
  variant = 'docked',
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const submitCurrentValue = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    if (!isUnitSelected) {
      onRequireUnit?.();
      return;
    }
    onSend(trimmed);
    setValue('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitCurrentValue();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitCurrentValue();
    }
  };

  const canSend = value.trim().length > 0 && !isLoading && isUnitSelected;

  const formContent = (
    <form
      onSubmit={handleSubmit}
      className="flex w-full items-end gap-2 rounded-[28px] border border-slate-200 bg-white py-2 pr-2 pl-5 shadow-sm transition focus-within:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[var(--brand-primary)]/20 dark:border-[#2e3446] dark:bg-[#1e2330] dark:shadow-[0_8px_30px_rgba(0,0,0,0.22)] dark:focus-within:border-[#93b4f5]/70"
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        placeholder={
          isUnitSelected
            ? ASSISTANT_CONFIG.inputPlaceholder
            : 'Selecione uma unidade acima para enviar sua dúvida...'
        }
        aria-label="Mensagem para o assistente"
        className="max-h-40 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-[0.94rem] dark:text-slate-100 dark:placeholder:text-slate-400/75"
      />

      <button
        type="submit"
        disabled={!canSend}
        aria-label="Enviar mensagem"
        title={
          isUnitSelected
            ? 'Enviar mensagem (Enter)'
            : 'Selecione uma Unidade Hospitalar primeiro'
        }
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:ring-offset-[#1e2330]"
        style={{
          backgroundColor: 'var(--brand-primary)',
          color: 'var(--brand-on-primary)',
        }}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowUp className="h-4 w-4 stroke-[2.4]" />
        )}
      </button>
    </form>
  );

  if (variant === 'hero') {
    return <div className="w-full max-w-xl">{formContent}</div>;
  }

  return (
    <div className="bg-gradient-to-t from-[#f6f8fc] via-[#f6f8fc]/95 to-transparent pt-3 pb-2 dark:from-[#151821] dark:via-[#151821]/95">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">{formContent}</div>
    </div>
  );
}
