import { useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import { getStoredSettings } from '../services/storage';
import { speakText } from '../services/soundEffects';
import { translations, TranslationStrings, LANGUAGE_SPEECH_CODES } from '../services/localization';

/**
 * Custom React hook 'useTranslation' that monitors appSettings.language
 * and provides localized UI strings, active language, and dynamic TTS audio voice
 * across the application in real-time when changed in Settings or Parent Dashboard.
 */
export function useTranslation(overrideLang?: LanguageCode) {
  const [lang, setLang] = useState<LanguageCode>(() => {
    if (overrideLang) return overrideLang;
    try {
      return getStoredSettings().language || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    if (overrideLang) {
      setLang(overrideLang);
      return;
    }
    const checkSettings = () => {
      try {
        const stored = getStoredSettings().language;
        if (stored && stored !== lang) {
          setLang(stored);
        }
      } catch {
        // Fallback
      }
    };
    checkSettings();
    window.addEventListener('storage', checkSettings);
    window.addEventListener('focus', checkSettings);
    return () => {
      window.removeEventListener('storage', checkSettings);
      window.removeEventListener('focus', checkSettings);
    };
  }, [overrideLang, lang]);

  const t: TranslationStrings = translations[lang] || translations.en;
  const speechLangCode: string = LANGUAGE_SPEECH_CODES[lang] || 'en-US';

  const speak = (
    text: string,
    options?: { pitch?: number; rate?: number; volume?: number; onEnd?: () => void }
  ) => {
    speakText(text, { ...options, lang: speechLangCode });
  };

  return { t, lang, speechLangCode, speak };
}

export default useTranslation;
