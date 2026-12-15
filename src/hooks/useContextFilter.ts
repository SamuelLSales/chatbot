import { useCallback, useEffect, useMemo, useState } from 'react';
import { ASSISTANT_CONFIG } from '../config/assistant';
import { getSectorsForUnit, isValidTasyUnit } from '../config/tasyUnits';

function getInitialUnit(): string {
  try {
    const stored = localStorage.getItem(ASSISTANT_CONFIG.storageKeys.unit);
    if (stored && isValidTasyUnit(stored)) {
      return stored;
    }
  } catch {
    // Ignora indisponibilidade de storage
  }
  return '';
}

function getInitialSector(unit: string): string {
  if (!unit) return '';
  try {
    const stored = localStorage.getItem(ASSISTANT_CONFIG.storageKeys.sector);
    if (stored && getSectorsForUnit(unit).includes(stored)) {
      return stored;
    }
  } catch {
    // Ignora indisponibilidade de storage
  }
  return '';
}

export function useContextFilter() {
  const [unidade, setUnidadeState] = useState<string>(getInitialUnit);
  const [setor, setSetorState] = useState<string>(() =>
    getInitialSector(unidade),
  );

  const availableSectors = useMemo(
    () => getSectorsForUnit(unidade),
    [unidade],
  );

  useEffect(() => {
    try {
      if (unidade) {
        localStorage.setItem(ASSISTANT_CONFIG.storageKeys.unit, unidade);
      } else {
        localStorage.removeItem(ASSISTANT_CONFIG.storageKeys.unit);
      }
    } catch {
      // Ignora erro de quota/privacidade
    }
  }, [unidade]);

  useEffect(() => {
    try {
      if (setor) {
        localStorage.setItem(ASSISTANT_CONFIG.storageKeys.sector, setor);
      } else {
        localStorage.removeItem(ASSISTANT_CONFIG.storageKeys.sector);
      }
    } catch {
      // Ignora erro de quota/privacidade
    }
  }, [setor]);

  const setUnidade = useCallback((nextUnit: string) => {
    const validUnit = isValidTasyUnit(nextUnit) ? nextUnit : '';
    setUnidadeState(validUnit);
    setSetorState((currentSector) => {
      if (!validUnit || !currentSector) return '';
      return getSectorsForUnit(validUnit).includes(currentSector)
        ? currentSector
        : '';
    });
  }, []);

  const setSetor = useCallback(
    (nextSector: string) => {
      if (!unidade || !nextSector) {
        setSetorState('');
        return;
      }
      setSetorState(
        availableSectors.includes(nextSector) ? nextSector : '',
      );
    },
    [unidade, availableSectors],
  );

  const setContext = useCallback((nextUnit: string, nextSector: string) => {
    const validUnit = isValidTasyUnit(nextUnit) ? nextUnit : '';
    setUnidadeState(validUnit);
    if (!validUnit || !nextSector) {
      setSetorState('');
      return;
    }
    setSetorState(
      getSectorsForUnit(validUnit).includes(nextSector) ? nextSector : '',
    );
  }, []);

  return {
    unidade,
    setor,
    availableSectors,
    setUnidade,
    setSetor,
    setContext,
  };
}
