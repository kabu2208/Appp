import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

import {
  Colors,
  type ThemeMode,
  type ThemePalette,
  type ThemePreference,
} from '@/constants/theme';

type ThemeContextValue = {
  /** User preference: follows system, or explicitly pinned to light/dark. */
  preference: ThemePreference;
  /** Resolved active mode: always 'light' or 'dark'. */
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemePalette;
  setPreference: (next: ThemePreference) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreference] = useState<ThemePreference>('system');

  const mode: ThemeMode = useMemo(() => {
    if (preference === 'system') {
      return systemScheme === 'dark' ? 'dark' : 'light';
    }
    return preference;
  }, [preference, systemScheme]);

  const toggleMode = useCallback(() => {
    setPreference((prev) => {
      const current = prev === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : prev;
      return current === 'dark' ? 'light' : 'dark';
    });
  }, [systemScheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      mode,
      isDark: mode === 'dark',
      colors: Colors[mode],
      setPreference,
      toggleMode,
    }),
    [preference, mode, toggleMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeContext must be used inside <AppThemeProvider>');
  }
  return ctx;
}
