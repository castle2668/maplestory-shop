import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import ja from './locales/ja.json'
import zhTW from './locales/zh-TW.json'

export const SUPPORTED_LANGUAGES = ['zh-TW', 'en', 'ja'] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
}

export const LANGUAGE_SHORT: Record<SupportedLanguage, string> = {
  'zh-TW': '中',
  en: 'EN',
  ja: '日',
}

const resources = {
  'zh-TW': { translation: zhTW },
  en: { translation: en },
  ja: { translation: ja },
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'zh-TW',
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  })

export default i18n
