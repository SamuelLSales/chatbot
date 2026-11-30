import { ASSISTANT_CONFIG } from '../config/assistant';

interface FhemigoMascotProps {
  variant?: 'hero' | 'thinking' | 'avatar';
  className?: string;
}

export function FhemigoMascot({
  variant = 'hero',
  className = '',
}: FhemigoMascotProps) {
  if (variant === 'avatar') {
    return (
      <div
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-white p-0.5 shadow-xs dark:border-[#2c3345] dark:bg-[#1d2230] ${className}`}
        aria-hidden="true"
      >
        <img
          src={ASSISTANT_CONFIG.mascotSrc}
          alt=""
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>
    );
  }

  if (variant === 'thinking') {
    return (
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 rounded-full bg-[#93b4f5]/20 blur-md dark:bg-[#93b4f5]/25" />
        <img
          src={ASSISTANT_CONFIG.mascotSrc}
          alt=""
          className="animate-fhemigo-think relative h-10 w-10 object-contain drop-shadow-sm"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`group relative flex flex-col items-center select-none ${className}`}
    >
      {/* Halo suave atrás do mascote */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/15 blur-2xl transition-opacity duration-500 group-hover:opacity-100 dark:bg-[#93b4f5]/15"
        aria-hidden="true"
      />

      <img
        src={ASSISTANT_CONFIG.mascotSrc}
        alt={ASSISTANT_CONFIG.mascotAlt}
        draggable={false}
        className="animate-fhemigo-float relative h-24 w-24 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)] transition-transform duration-300 group-hover:scale-105 sm:h-28 sm:w-28"
      />

      {/* Sombra no chão sincronizada com a flutuação */}
      <div
        className="animate-fhemigo-shadow mt-1 h-2 w-14 rounded-full bg-slate-900/25 blur-[3px] dark:bg-black/55"
        aria-hidden="true"
      />
    </div>
  );
}

