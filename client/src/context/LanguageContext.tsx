import React, { createContext, useContext, useState, useCallback } from 'react';
import { Language } from '../types/index.ts';
import { TRANSLATIONS } from '../utils/translations.ts';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isMarathi: boolean;
  isEnglish: boolean;
  isHindi: boolean;
}

const LANGUAGE_STORAGE_KEY = 'gramsetu_language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'EN' || saved === 'MR' || saved === 'HI') {
      return saved as Language;
    }
    return 'MR';
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch (e) {
      console.warn('Could not save language to localStorage:', e);
    }
  }, []);

  // Translation lookup with variable interpolation: {{variable}}
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const activeDict = TRANSLATIONS[language] || TRANSLATIONS.EN;
      let text = activeDict[key];

      // Fallback to English if translation key missing in current language
      if (!text && TRANSLATIONS.EN) {
        text = TRANSLATIONS.EN[key];
      }

      if (!text) {
        return key;
      }

      if (params) {
        Object.entries(params).forEach(([paramKey, paramVal]) => {
          text = text.replace(new RegExp(`{{${paramKey}}}`, 'g'), String(paramVal));
        });
      }

      return text;
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isMarathi: language === 'MR',
        isEnglish: language === 'EN',
        isHindi: language === 'HI',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
