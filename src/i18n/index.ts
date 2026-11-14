import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import type { Lang } from '@/data/types';
import { bn } from './bn';
import { en } from './en';

const STORAGE_KEY = 'qbank-lang';

function initialLang(): Lang {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'bn') return saved;
  }
  return 'en';
}

const start = initialLang();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    bn: { translation: bn },
  },
  lng: start,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = start;
}

export function setLanguage(next: Lang): void {
  void i18n.changeLanguage(next);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, next);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
  }
}

export function useLanguage() {
  const { i18n: instance } = useTranslation();
  const lang: Lang = instance.language === 'bn' ? 'bn' : 'en';
  return {
    lang,
    setLang: setLanguage,
    toggle: () => setLanguage(lang === 'en' ? 'bn' : 'en'),
  };
}

export default i18n;