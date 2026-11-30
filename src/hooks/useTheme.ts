import { useEffect, useState } from 'react';
import { ASSISTANT_CONFIG } from '../config/assistant';
import type { ThemeMode } from '../types/chat';

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(ASSISTANT_CONFIG.storageKeys.theme);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignora indisponibilidade de storage
  }

  // Tema escuro como padrão para manter fidelidade ao visual do Fhemigo
  return 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      localStorage.setItem(ASSISTANT_CONFIG.storageKeys.theme, theme);
    } catch {
      // Ignora erro de quota/privacidade
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}
