import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getStoredLanguage, storeLanguage, isRTL } from '../i18n';

interface LanguageContextType {
  language: string;
  rtl: boolean;
  changeLanguage: (lang: string) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'he',
  rtl: true,
  changeLanguage: async () => {},
});

export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState(i18n.language || 'he');
  const [rtl, setRtl] = useState(isRTL(i18n.language || 'he'));

  useEffect(() => {
    const loadLanguage = async () => {
      const stored = await getStoredLanguage();
      if (stored) {
        await changeLanguage(stored);
      }
    };
    loadLanguage();
  }, []);

  const changeLanguage = async (lang: string) => {
    await i18n.changeLanguage(lang);
    setLanguage(lang);
    const newRtl = isRTL(lang);
    setRtl(newRtl);
    await storeLanguage(lang);

    if (Platform.OS !== 'web') {
      if (I18nManager.isRTL !== newRtl) {
        I18nManager.allowRTL(newRtl);
        I18nManager.forceRTL(newRtl);
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, rtl, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
