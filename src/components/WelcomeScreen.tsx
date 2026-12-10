import { ASSISTANT_CONFIG } from '../config/assistant';
import { ChatInput } from './ChatInput';
import { FhemigoMascot } from './FhemigoMascot';

interface WelcomeScreenProps {
  onSend: (prompt: string) => void;
  isLoading: boolean;
  isUnitSelected: boolean;
  onRequireUnit: () => void;
}

export function WelcomeScreen({
  onSend,
  isLoading,
  isUnitSelected,
  onRequireUnit,
}: WelcomeScreenProps) {
  const handleSelectSuggestion = (prompt: string) => {
    if (!isUnitSelected) {
      onRequireUnit();
      return;
    }
    onSend(prompt);
  };

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-2 py-8">
      <FhemigoMascot variant="hero" className="mb-4" />

      <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        {ASSISTANT_CONFIG.welcomeTitle}
      </h1>

      <p className="mt-2.5 max-w-md text-center text-sm text-slate-500 sm:text-[15px] dark:text-slate-400">
        {ASSISTANT_CONFIG.welcomeDescription}
      </p>

      <div className="mt-7 flex w-full justify-center">
        <ChatInput
          onSend={onSend}
          isLoading={isLoading}
          isUnitSelected={isUnitSelected}
          onRequireUnit={onRequireUnit}
          variant="hero"
        />
      </div>

      <div className="mt-4 flex max-w-xl flex-wrap items-center justify-center gap-2">
        {ASSISTANT_CONFIG.suggestedQuestions.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={isLoading}
            onClick={() => handleSelectSuggestion(item.prompt)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-2xs transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:pointer-events-none disabled:opacity-50 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-[#93b4f5]/60 dark:hover:bg-[#23293a] dark:hover:text-white"
            title={
              isUnitSelected
                ? item.prompt
                : 'Selecione uma Unidade Hospitalar primeiro'
            }
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
