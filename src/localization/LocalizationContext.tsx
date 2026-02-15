import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppLanguage, translate } from './translations';

type LocalizationContextType = {
  ready: boolean;
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  isRTL: boolean;
  t: (label: string) => string;
  arabicFontFamily: string;
};

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);
const LANGUAGE_STORAGE_KEY = '@unite/language';

export function LocalizationProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadLanguage = async () => {
      try {
        const storedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

        if (isMounted && (storedLanguage === 'en' || storedLanguage === 'ar')) {
          setLanguageState(storedLanguage);
        }
      } finally {
        if (isMounted) {
          setReady(true);
        }
      }
    };

    void loadLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  const setLanguage = useCallback((nextLanguage: AppLanguage) => {
    setLanguageState((previousLanguage) => {
      if (previousLanguage === nextLanguage) {
        return previousLanguage;
      }

      void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage).catch(() => undefined);
      return nextLanguage;
    });
  }, []);

  const value = useMemo<LocalizationContextType>(() => {
    const isRTL = language === 'ar';
    // Arabic uses KO Sans via runtime aliasing of InstrumentSans families in App.tsx.
    const arabicFontFamily = 'InstrumentSans_400Regular';

    return {
      ready,
      language,
      setLanguage,
      isRTL,
      t: (label: string) => translate(label, language),
      arabicFontFamily,
    };
  }, [language, ready, setLanguage]);

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
}

export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within LocalizationProvider');
  }
  return context;
}
