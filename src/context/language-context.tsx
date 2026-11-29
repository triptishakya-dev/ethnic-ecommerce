"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dictionaries, type Language, type TranslationKey } from "@/data/translations";
import { STORAGE_KEYS } from "@/lib/constants";
import { createPersistentStore } from "@/lib/persistent-store";

const languageStore = createPersistentStore<Language>(STORAGE_KEYS.language, "en");

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.getSnapshot,
    languageStore.getServerSnapshot,
  );

  const setLanguage = useCallback((lang: Language) => languageStore.set(lang), []);

  const value = useMemo<LanguageContextValue>(() => {
    const dict = dictionaries[language] ?? dictionaries.en;
    return {
      language,
      setLanguage,
      t: (key) => dict[key] ?? dictionaries.en[key],
    };
  }, [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
