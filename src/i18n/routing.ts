import { defineRouting } from "next-intl/routing";

export const locales = ["en", "ms", "zh"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
});

// Labels shown in the language switcher.
export const localeLabels: Record<Locale, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  ms: { short: "BM", full: "Bahasa Melayu" },
  zh: { short: "中文", full: "中文" },
};
