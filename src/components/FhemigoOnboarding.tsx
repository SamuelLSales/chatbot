import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Search,
  Sparkles,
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
  const [sectorQuery, setSectorQuery] = useState('');

  const filteredSectors = useMemo(() => {
    const query = normalizeSearch(sectorQuery.trim());
    if (!query) return availableSectors;
    return availableSectors.filter((sectorName) =>
      normalizeSearch(sectorName).includes(query),
    );
  }, [availableSectors, sectorQuery]);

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

  // Passo 2: Fhemigo pergunta o Setor (opcional) com seletor visual e busca
  const isAllSectors = setor === '';

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-2 py-6">
      <FhemigoMascot variant="hero" className="mb-3" />

      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#2c3242] dark:bg-[#1c202c] dark:text-slate-300">
        <Building2 className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
        <span>{unidade}</span>
      </div>

      <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        Deseja filtrar por algum setor?
      </h1>

      <p className="mt-2 max-w-md text-center text-sm text-slate-500 sm:text-[15px] dark:text-slate-400">
        Opcional — escolha um setor abaixo ou continue buscando em todos os
        manuais da unidade.
      </p>

      {/* Container visual do seletor de setores */}
      <div className="mt-5 w-full max-w-2xl rounded-2xl border border-slate-200/90 bg-white/90 p-3.5 shadow-sm backdrop-blur-sm sm:p-4 dark:border-[#272d3d] dark:bg-[#1b202c]/90">
        {/* Campo de busca rápida */}
        <div className="relative mb-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={sectorQuery}
            onChange={(event) => setSectorQuery(event.target.value)}
            placeholder="Buscar setor (ex.: ADEP, Farmácia, PEP, Faturamento)..."
            aria-label="Filtrar setores"
            className="w-full rounded-full border border-slate-200 bg-slate-50/80 py-2 pr-9 pl-10 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 sm:text-[13px] dark:border-[#2e3446] dark:bg-[#151821] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#93b4f5]/70"
          />
          {sectorQuery && (
            <button
              type="button"
              onClick={() => setSectorQuery('')}
              aria-label="Limpar busca de setor"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-[#2a3144] dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Grade de chips clicáveis */}
        <div className="max-h-56 overflow-y-auto pr-1">
          <div className="flex flex-wrap gap-2">
            {!sectorQuery.trim() && (
              <button
                type="button"
                onClick={() => onChangeSetor('')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:text-[13px] ${
                  isAllSectors
                    ? 'border-transparent shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] dark:border-[#2e3446] dark:bg-[#151821] dark:text-slate-200 dark:hover:border-[#93b4f5]/60 dark:hover:bg-[#23293a]'
                }`}
                style={
                  isAllSectors
                    ? {
                        backgroundColor: 'var(--brand-primary)',
                        color: 'var(--brand-on-primary)',
                      }
                    : undefined
                }
              >
                {isAllSectors ? (
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                )}
                <span>Todos os setores</span>
              </button>
            )}

            {filteredSectors.map((sectorName) => {
              const isSelected = setor === sectorName;
              return (
                <button
                  key={sectorName}
                  type="button"
                  onClick={() => onChangeSetor(sectorName)}
                  onDoubleClick={() => {
                    onChangeSetor(sectorName);
                    onConfirm();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-left text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:text-[13px] ${
                    isSelected
                      ? 'border-transparent font-semibold shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-slate-950 dark:border-[#2c3242] dark:bg-[#151821]/80 dark:text-slate-300 dark:hover:border-[#93b4f5]/60 dark:hover:bg-[#23293a] dark:hover:text-white'
                  }`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--brand-primary)',
                          color: 'var(--brand-on-primary)',
                        }
                      : undefined
                  }
                >
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                  )}
                  <span>{sectorName}</span>
                </button>
              );
            })}

            {filteredSectors.length === 0 && (
              <p className="w-full py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                Nenhum setor encontrado para &ldquo;{sectorQuery}&rdquo;.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="mt-5 flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setSectorQuery('');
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
    </section>
  );
}
