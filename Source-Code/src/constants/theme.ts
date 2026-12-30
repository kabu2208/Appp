import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#334155',
    background: '#F1F5F9',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E2E8F0',
    surface: '#FFFFFF',
    surfaceElevated: '#E8EEF5',
    border: '#CBD5E1',
    accent: '#1E3A8A',
    accentStrong: '#172554',
    accentSubtle: '#DBEAFE',
    accentText: '#1E3A8A',
    onAccent: '#FFFFFF',
    success: '#047857',
    warning: '#B45309',
    danger: '#B91C1C',
    info: '#1D4ED8',
  },
  dark: {
    text: '#F1F5F9',
    textSecondary: '#B6C4D8',
    background: '#0B1220',
    backgroundElement: '#131D2E',
    backgroundSelected: '#1E2C44',
    surface: '#131D2E',
    surfaceElevated: '#1B273B',
    border: '#2B3B55',
    accent: '#1D4ED8',
    accentStrong: '#1E40AF',
    accentSubtle: '#162C5B',
    accentText: '#93C5FD',
    onAccent: '#FFFFFF',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    info: '#60A5FA',
  },
} as const;

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'system' | ThemeMode;
export type ThemePalette = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/** Large-text accessible typography scale (minimum body text 18px). */
export const Typography = {
  display: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600' as const,
  },
  heading: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400' as const,
  },
  label: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  small: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },
  smallBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700' as const,
  },
  caption: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
} as const;

/** Minimum accessible touch target sizes (56dp / 56px). */
export const TouchTarget = {
  min: 56,
  comfortable: 64,
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 56, android: 84 }) ?? 0;
export const MaxContentWidth = 840;
