import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Layers,
  Search,
  X,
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

function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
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
  const [isOpen, setIsOpen] = useState(false);
  const [sectorQuery, setSectorQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredSectors = useMemo(() => {
    const query = normalizeSearch(sectorQuery.trim());
    if (!query) return availableSectors;
    return availableSectors.filter((sectorName) =>
      normalizeSearch(sectorName).includes(query),
    );
  }, [availableSectors, sectorQuery]);

  // Fecha o dropdown ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Foca a busca ao abrir o menu
  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setSectorQuery('');
    }
  }, [isOpen]);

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
              onClick={() => {
                setIsOpen(false);
                setSectorQuery('');
                onSelectUnidade(unitName);
              }}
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

  // Passo 2: Fhemigo pergunta o Setor (opcional) com dropdown customizado moderno
  const handleChooseSector = (value: string) => {
    onChangeSetor(value);
    setIsOpen(false);
  };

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
        {/* Custom modern dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            id="fhemigo-onboarding-sector"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className={`flex w-full items-center justify-between gap-3 rounded-full border bg-white py-3 pr-4 pl-4 text-left text-sm font-medium shadow-xs transition focus:outline-none focus:ring-2 dark:bg-[#1e2330] ${
              isOpen
                ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/20 dark:border-[#93b4f5]/70'
                : 'border-slate-200 hover:border-slate-300 dark:border-[#2e3446] dark:hover:border-[#3c445a]'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Layers className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
              <span className="truncate text-slate-800 dark:text-slate-100">
                {setor || 'Todos os setores'}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[var(--brand-primary)]' : ''
              }`}
            />
          </button>

          {isOpen && (
            <div
              role="listbox"
              aria-label="Lista de setores"
              className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl ring-1 ring-black/5 dark:border-[#2e3446] dark:bg-[#1b202c] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] dark:ring-white/5"
            >
              {/* Busca rápida dentro da lista */}
              <div className="border-b border-slate-100 p-2 dark:border-[#272d3d]">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={sectorQuery}
                    onChange={(event) => setSectorQuery(event.target.value)}
                    placeholder="Filtrar setor..."
                    aria-label="Filtrar lista de setores"
                    className="w-full rounded-xl bg-slate-50 py-1.5 pr-8 pl-8.5 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-slate-100/80 focus:outline-none sm:text-[13px] dark:bg-[#151821] dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  {sectorQuery && (
                    <button
                      type="button"
                      onClick={() => setSectorQuery('')}
                      aria-label="Limpar busca"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Opções em lista */}
              <div className="max-h-60 overflow-y-auto p-1.5">
                {!sectorQuery.trim() && (
                  <button
                    type="button"
                    role="option"
                    aria-selected={setor === ''}
                    onClick={() => handleChooseSector('')}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition sm:text-[13px] ${
                      setor === ''
                        ? 'bg-[var(--brand-primary-soft)] font-semibold text-[var(--brand-primary)] dark:bg-[#93b4f5]/15 dark:text-[#93b4f5]'
                        : 'font-medium text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-[#23293a]'
                    }`}
                  >
                    <span>Todos os setores</span>
                    {setor === '' && (
                      <Check className="h-4 w-4 shrink-0 stroke-[2.4]" />
                    )}
                  </button>
                )}

                {filteredSectors.map((sectorName) => {
                  const isSelected = setor === sectorName;
                  return (
                    <button
                      key={sectorName}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleChooseSector(sectorName)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition sm:text-[13px] ${
                        isSelected
                          ? 'bg-[var(--brand-primary-soft)] font-semibold text-[var(--brand-primary)] dark:bg-[#93b4f5]/15 dark:text-[#93b4f5]'
                          : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-[#23293a] dark:hover:text-white'
                      }`}
                    >
                      <span className="truncate">{sectorName}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 stroke-[2.4]" />
                      )}
                    </button>
                  );
                })}

                {filteredSectors.length === 0 && (
                  <p className="py-5 text-center text-xs text-slate-400 dark:text-slate-500">
                    Nenhum setor encontrado.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onBackToUnits();
            }}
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
