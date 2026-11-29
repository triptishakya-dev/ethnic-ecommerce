"use client";

import { useLanguage } from "@/context/language-context";
import type { TranslationKey } from "@/data/translations";

/** Renders a translated string from the local dictionaries (usable inside server components). */
export function T({ k }: { k: TranslationKey }) {
  const { t } = useLanguage();
  return <>{t(k)}</>;
}
