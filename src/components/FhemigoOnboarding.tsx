import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { TASY_UNITS } from '../config/tasyUnits';
import { FhemigoMascot } from './FhemigoMascot';

interface FhemigoOnboardingProps {
  unidade: string;
  setor: string;
  availableSectors: readonly string[];
  onSelectUnidade: (unit: string) => void;
  onChangeSetor: (sector: string) => void;
  onBackToUnits: () => void;
  onConfirm: () => void;
}

export function FhemigoOnboarding({
  unidade,
  setor,
  availableSectors,
  onSelectUnidade,
  onChangeSetor,
  onBackToUnits,
  onConfirm,
}: FhemigoOnboardingProps) {
  const [isUnitMenuOpen, setIsUnitMenuOpen] = useState(false);
  const [isSectorMenuOpen, setIsSectorMenuOpen] = useState(false);
  const [hasPickedSector, setHasPickedSector] = useState<boolean>(() =>
    Boolean(setor),
  );

  const unitMenuRef = useRef<HTMLDivElement | null>(null);
  const sectorMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isUnitMenuOpen && !isSectorMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        isUnitMenuOpen &&
        unitMenuRef.current &&
        !unitMenuRef.current.contains(target)
      ) {
        setIsUnitMenuOpen(false);
      }
      if (
        isSectorMenuOpen &&
        sectorMenuRef.current &&
        !sectorMenuRef.current.contains(target)
      ) {
        setIsSectorMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsUnitMenuOpen(false);
        setIsSectorMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUnitMenuOpen, isSectorMenuOpen]);

  // Passo 1: Fhemigo pede a Unidade Hospitalar (obrigatória) via botão + lista
  if (!unidade) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-2 py-8">
        <FhemigoMascot variant="hero" className="mb-4" />

        <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Por qual unidade começamos?
        </h1>

        <p className="mt-2.5 max-w-md text-center text-sm text-slate-500 sm:text-[15px] dark:text-slate-400">
          Escolha sua unidade hospitalar para eu direcionar a consulta nos
          manuais do Tasy.
        </p>

        <div ref={unitMenuRef} className="relative mt-7 w-full max-w-md">
          <button
            type="button"
            id="fhemigo-onboarding-unit"
            aria-haspopup="listbox"
            aria-expanded={isUnitMenuOpen}
            onClick={() => setIsUnitMenuOpen((prev) => !prev)}
            className={`flex w-full items-center justify-between gap-3 rounded-full border bg-white py-3.5 pr-4 pl-5 text-left text-sm font-medium shadow-sm transition focus:outline-none focus:ring-2 dark:bg-[#1e2330] dark:shadow-[0_8px_30px_rgba(0,0,0,0.22)] ${
              isUnitMenuOpen
                ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/20 dark:border-[#93b4f5]/70'
                : 'border-slate-200 hover:border-[var(--brand-primary)]/70 dark:border-[#2e3446] dark:hover:border-[#93b4f5]/50'
            }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--brand-primary-soft)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Building2 className="h-4 w-4" />
              </span>
              <span className="truncate text-slate-600 dark:text-slate-200">
                Selecionar unidade hospitalar
              </span>
            </span>

            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                isUnitMenuOpen ? 'rotate-180 text-[var(--brand-primary)]' : ''
              }`}
            />
          </button>

          {isUnitMenuOpen && (
            <div
              role="listbox"
              aria-label="Unidades hospitalares da FHEMIG"
              className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl ring-1 ring-black/5 dark:border-[#2e3446] dark:bg-[#1b202c] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] dark:ring-white/5"
            >
              <div className="max-h-64 overflow-y-auto">
                {TASY_UNITS.map((unitName) => (
                  <button
                    key={unitName}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      setIsUnitMenuOpen(false);
                      setIsSectorMenuOpen(false);
                      setHasPickedSector(false);
                      onSelectUnidade(unitName);
                    }}
                    className="group flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-[var(--brand-primary-soft)] hover:text-slate-950 sm:text-[13px] dark:text-slate-200 dark:hover:bg-[#23293a] dark:hover:text-white"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-[var(--brand-primary)]" />
                      <span className="truncate">{unitName}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)] group-hover:opacity-100 dark:text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Passo 2: Fhemigo pede a escolha do Setor antes de iniciar a conversa
  const sectorLabel = hasPickedSector
    ? setor || 'Todos os setores'
    : 'Selecionar setor';

  const handleChooseSector = (value: string) => {
    onChangeSetor(value);
    setHasPickedSector(true);
    setIsSectorMenuOpen(false);
  };

  return (
    <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-2 py-8">
      <FhemigoMascot variant="hero" className="mb-4" />

      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300">
        <Building2 className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
        <span>{unidade}</span>
      </div>

      <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        Qual setor você deseja consultar?
      </h1>

      <p className="mt-2.5 max-w-md text-center text-sm text-slate-500 sm:text-[15px] dark:text-slate-400">
        Escolha um setor específico ou selecione &ldquo;Todos os setores&rdquo;
        para iniciar a conversa.
      </p>

      <div className="mt-7 w-full max-w-md space-y-4">
        <div ref={sectorMenuRef} className="relative">
          <button
            type="button"
            id="fhemigo-onboarding-sector"
            aria-haspopup="listbox"
            aria-expanded={isSectorMenuOpen}
            onClick={() => setIsSectorMenuOpen((prev) => !prev)}
            className={`flex w-full items-center justify-between gap-3 rounded-full border bg-white py-3.5 pr-4 pl-5 text-left text-sm font-medium shadow-sm transition focus:outline-none focus:ring-2 dark:bg-[#1e2330] dark:shadow-[0_8px_30px_rgba(0,0,0,0.22)] ${
              isSectorMenuOpen
                ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/20 dark:border-[#93b4f5]/70'
                : 'border-slate-200 hover:border-[var(--brand-primary)]/70 dark:border-[#2e3446] dark:hover:border-[#93b4f5]/50'
            }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--brand-primary-soft)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Layers className="h-4 w-4" />
              </span>
              <span
                className={`truncate ${
                  hasPickedSector
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {sectorLabel}
              </span>
            </span>

            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                isSectorMenuOpen ? 'rotate-180 text-[var(--brand-primary)]' : ''
              }`}
            />
          </button>

          {isSectorMenuOpen && (
            <div
              role="listbox"
              aria-label={`Setores de ${unidade}`}
              className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl ring-1 ring-black/5 dark:border-[#2e3446] dark:bg-[#1b202c] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] dark:ring-white/5"
            >
              <div className="max-h-64 overflow-y-auto">
                <button
                  type="button"
                  role="option"
                  aria-selected={hasPickedSector && setor === ''}
                  onClick={() => handleChooseSector('')}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs transition sm:text-[13px] ${
                    hasPickedSector && setor === ''
                      ? 'bg-[var(--brand-primary-soft)] font-semibold text-[var(--brand-primary)] dark:bg-[#93b4f5]/15 dark:text-[#93b4f5]'
                      : 'font-medium text-slate-700 hover:bg-[var(--brand-primary-soft)] hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#23293a] dark:hover:text-white'
                  }`}
                >
                  <span>Todos os setores</span>
                  {hasPickedSector && setor === '' && (
                    <Check className="h-4 w-4 shrink-0 stroke-[2.4]" />
                  )}
                </button>

                {availableSectors.map((sectorName) => {
                  const isSelected = hasPickedSector && setor === sectorName;
                  return (
                    <button
                      key={sectorName}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleChooseSector(sectorName)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs transition sm:text-[13px] ${
                        isSelected
                          ? 'bg-[var(--brand-primary-soft)] font-semibold text-[var(--brand-primary)] dark:bg-[#93b4f5]/15 dark:text-[#93b4f5]'
                          : 'font-medium text-slate-700 hover:bg-[var(--brand-primary-soft)] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#23293a] dark:hover:text-white'
                      }`}
                    >
                      <span className="truncate">{sectorName}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 stroke-[2.4]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setIsUnitMenuOpen(false);
              setIsSectorMenuOpen(false);
              setHasPickedSector(false);
              onBackToUnits();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:text-sm dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-[#3c445a] dark:hover:bg-[#232837] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Trocar unidade</span>
          </button>

          <button
            type="button"
            disabled={!hasPickedSector}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold shadow-sm transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm dark:focus-visible:ring-offset-[#151821]"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <span>Iniciar conversa</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
