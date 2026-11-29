"use client";

import { Globe } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/context/language-context";
import { LANGUAGES, type Language } from "@/data/translations";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger
        aria-label="Change language"
        className={cn(
          "h-10 w-auto gap-1.5 border-0 bg-transparent px-2.5 text-xs font-medium uppercase tracking-wider text-ink shadow-none hover:bg-ivory focus-visible:ring-0 [&>svg:last-child]:hidden",
          className,
        )}
      >
        <Globe className="h-[18px] w-[18px]" strokeWidth={1.5} />
        <SelectValue>{language.toUpperCase()}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        {LANGUAGES.map((l) => (
          <SelectItem key={l.code} value={l.code}>
            {l.native}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
