import * as SecureStore from 'expo-secure-store';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import {
  TRANSLATIONS,
  type AppLanguage,
  type FontScaleMode,
  type TranslationKeys,
} from '@/i18n/translations';

const LANGUAGE_KEY = 'slate_signal_language';
const FONT_SCALE_KEY = 'slate_signal_font_scale';

type LanguageContextValue = {
  language: AppLanguage;
  fontScaleMode: FontScaleMode;
  fontMultiplier: number;
  t: TranslationKeys;
  setLanguage: (lang: AppLanguage) => void;
  setFontScaleMode: (mode: FontScaleMode) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

async function readSetting(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeSetting(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch {
    // Ignore storage errors
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [fontScaleMode, setFontScaleModeState] = useState<FontScaleMode>('large');

  useEffect(() => {
    let active = true;
    void Promise.all([readSetting(LANGUAGE_KEY), readSetting(FONT_SCALE_KEY)]).then(
      ([savedLang, savedScale]) => {
        if (!active) return;
        if (savedLang === 'en' || savedLang === 'ta') {
          setLanguageState(savedLang);
        }
        if (savedScale === 'large' || savedScale === 'extraLarge') {
          setFontScaleModeState(savedScale);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    void writeSetting(LANGUAGE_KEY, lang);
  }, []);

  const setFontScaleMode = useCallback((mode: FontScaleMode) => {
    setFontScaleModeState(mode);
    void writeSetting(FONT_SCALE_KEY, mode);
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const fontMultiplier = fontScaleMode === 'extraLarge' ? 1.22 : 1;
    return {
      language,
      fontScaleMode,
      fontMultiplier,
      t: TRANSLATIONS[language],
      setLanguage,
      setFontScaleMode,
    };
  }, [language, fontScaleMode, setLanguage, setFontScaleMode]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside <LanguageProvider>');
  }
  return ctx;
}
