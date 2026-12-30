import { useThemeContext } from '@/context/theme-context';

export function useTheme() {
  return useThemeContext().colors;
}

export function useThemeMode() {
  const { mode, preference, isDark, setPreference, toggleMode } = useThemeContext();
  return { mode, preference, isDark, setPreference, toggleMode };
}
