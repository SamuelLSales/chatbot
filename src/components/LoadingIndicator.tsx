import { ASSISTANT_CONFIG } from '../config/assistant';
import { FhemigoMascot } from './FhemigoMascot';

export function LoadingIndicator() {
  return (
    <div
      className="flex items-center gap-3"
      role="status"
      aria-live="polite"
      aria-label={ASSISTANT_CONFIG.loadingText}
    >
      <FhemigoMascot variant="thinking" />

      <div className="inline-flex items-center rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs dark:border-[#272d3d] dark:bg-[#1c212e]">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span
            className="animate-pulse-dot h-2 w-2 rounded-full"
            style={{
              backgroundColor: 'var(--brand-primary)',
              animationDelay: '0ms',
            }}
          />
          <span
            className="animate-pulse-dot h-2 w-2 rounded-full"
            style={{
              backgroundColor: 'var(--brand-primary)',
              animationDelay: '180ms',
            }}
          />
          <span
            className="animate-pulse-dot h-2 w-2 rounded-full"
            style={{
              backgroundColor: 'var(--brand-primary)',
              animationDelay: '360ms',
            }}
          />
        </div>
      </div>
    </div>
  );
}
