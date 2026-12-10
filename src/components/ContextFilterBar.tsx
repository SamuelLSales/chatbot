import type { RefObject } from 'react';
import { AlertCircle, Building2, Layers } from 'lucide-react';
import { TASY_UNITS } from '../config/tasyUnits';

interface ContextFilterBarProps {
  unidade: string;
  setor: string;
  availableSectors: readonly string[];
  onChangeUnidade: (value: string) => void;
  onChangeSetor: (value: string) => void;
  showMissingUnitWarning: boolean;
  unitSelectRef?: RefObject<HTMLSelectElement | null>;
  disabled?: boolean;
}

export function ContextFilterBar({
  unidade,
  setor,
  availableSectors,
  onChangeUnidade,
  onChangeSetor,
  showMissingUnitWarning,
  unitSelectRef,
  disabled = false,
}: ContextFilterBarProps) {
  const isMissingUnit = !unidade;

  return (
    <div className="sticky top-14 z-10 border-b border-slate-200/80 bg-[#f6f8fc]/95 backdrop-blur-md dark:border-[#232836] dark:bg-[#151821]/95">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          {/* Select de Unidade Hospitalar (obrigatório) */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label
              htmlFor="tasy-unit-select"
              className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <Building2 className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              <span>
                Unidade
                <span className="ml-0.5 text-rose-500" aria-hidden="true">
                  *
                </span>
              </span>
            </label>

            <select
              ref={unitSelectRef}
              id="tasy-unit-select"
              value={unidade}
              disabled={disabled}
              onChange={(event) => onChangeUnidade(event.target.value)}
              aria-required="true"
              aria-invalid={showMissingUnitWarning && isMissingUnit}
              className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px] ${
                showMissingUnitWarning && isMissingUnit
                  ? 'border-amber-400 bg-amber-50/70 text-slate-900 focus:border-amber-500 focus:ring-amber-400/30 dark:border-amber-500/70 dark:bg-amber-950/30 dark:text-slate-100'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-100 dark:hover:border-[#3c445a] dark:focus:border-[#93b4f5]/70'
              }`}
            >
              <option value="">Selecione a unidade hospitalar...</option>
              {TASY_UNITS.map((unitName) => (
                <option key={unitName} value={unitName}>
                  {unitName}
                </option>
              ))}
            </select>
          </div>

          {/* Select de Setor (opcional, dinâmico conforme Unidade) */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label
              htmlFor="tasy-sector-select"
              className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <Layers className="h-3.5 w-3.5 text-slate-400 dark:text-slate-400" />
              <span>Setor</span>
            </label>

            <select
              id="tasy-sector-select"
              value={setor}
              disabled={disabled || isMissingUnit}
              onChange={(event) => onChangeSetor(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition hover:border-slate-300 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px] dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-100 dark:hover:border-[#3c445a] dark:focus:border-[#93b4f5]/70"
            >
              <option value="">Todos os setores</option>
              {availableSectors.map((sectorName) => (
                <option key={sectorName} value={sectorName}>
                  {sectorName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isMissingUnit && (
          <div
            role="status"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
              showMissingUnitWarning
                ? 'bg-amber-100/90 font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'
                : 'bg-slate-100/90 text-slate-600 dark:bg-[#1c202c] dark:text-slate-400'
            }`}
          >
            <AlertCircle
              className={`h-3.5 w-3.5 shrink-0 ${
                showMissingUnitWarning
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-[var(--brand-primary)]'
              }`}
            />
            <span>
              Escolha sua <strong>Unidade Hospitalar</strong> acima para liberar
              as perguntas ao Fhemigo.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
