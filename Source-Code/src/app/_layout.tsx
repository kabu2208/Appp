import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { LockScreen } from '@/components/ui/lock-screen';
import { AppLockProvider, useAppLock } from '@/context/app-lock-context';
import { DatabaseProvider } from '@/context/database-context';
import { LanguageProvider } from '@/context/language-context';
import { SafetyProvider } from '@/context/safety-context';
import { AppThemeProvider, useThemeContext } from '@/context/theme-context';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isDark, colors } = useThemeContext();
  const { isHydrated, isLocked, emergencyBypass } = useAppLock();

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
      },
    };
  }, [isDark, colors]);

  // Never block safety/emergency screens when emergency bypass is active.
  const showLockScreen = isHydrated && isLocked && !emergencyBypass;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AnimatedSplashOverlay />
      {showLockScreen ? <LockScreen /> : <AppTabs />}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <LanguageProvider>
        <DatabaseProvider>
          <SafetyProvider>
            <AppLockProvider>
              <RootNavigator />
            </AppLockProvider>
          </SafetyProvider>
        </DatabaseProvider>
      </LanguageProvider>
    </AppThemeProvider>
  );
}
