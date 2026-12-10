import { ArrowLeft, ArrowRight, Building2, Layers } from 'lucide-react';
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
  // Passo 1: Fhemigo pede a Unidade Hospitalar (obrigatória)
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

        <div className="mt-7 flex w-full max-w-xl flex-wrap items-center justify-center gap-2.5">
          {TASY_UNITS.map((unitName) => (
            <button
              key={unitName}
              type="button"
              onClick={() => onSelectUnidade(unitName)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:text-[13px] dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-200 dark:hover:border-[#93b4f5]/70 dark:hover:bg-[#23293a] dark:hover:text-white"
            >
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
              <span>{unitName}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  // Passo 2: Fhemigo pergunta o Setor (opcional) antes de abrir o chat
  return (
    <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-2 py-8">
      <FhemigoMascot variant="hero" className="mb-4" />

      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300">
        <Building2 className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
        <span>{unidade}</span>
      </div>

      <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        Deseja filtrar por algum setor?
      </h1>

      <p className="mt-2.5 max-w-md text-center text-sm text-slate-500 sm:text-[15px] dark:text-slate-400">
        Opcional — selecione um setor específico ou continue buscando em todos
        os manuais da unidade.
      </p>

      <div className="mt-7 w-full max-w-md space-y-4">
        <div className="relative">
          <Layers
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            id="fhemigo-onboarding-sector"
            aria-label="Selecionar setor (opcional)"
            value={setor}
            onChange={(event) => onChangeSetor(event.target.value)}
            className="w-full appearance-none rounded-full border border-slate-200 bg-white py-3 pr-10 pl-11 text-sm font-medium text-slate-800 shadow-xs transition hover:border-slate-300 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 dark:border-[#2e3446] dark:bg-[#1e2330] dark:text-slate-100 dark:hover:border-[#3c445a] dark:focus:border-[#93b4f5]/70"
          >
            <option value="">Todos os setores</option>
            {availableSectors.map((sectorName) => (
              <option key={sectorName} value={sectorName}>
                {sectorName}
              </option>
            ))}
          </select>
          <span
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-slate-400"
            aria-hidden="true"
          >
            ▾
          </span>
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onBackToUnits}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:text-sm dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300 dark:hover:border-[#3c445a] dark:hover:bg-[#232837] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Trocar unidade</span>
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold shadow-sm transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 sm:text-sm dark:focus-visible:ring-offset-[#151821]"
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
