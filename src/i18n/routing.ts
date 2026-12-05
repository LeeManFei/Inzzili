import { defineRouting } from "next-intl/routing";

export const locales = ["en", "ms", "zh"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  // A language picked from the menu is remembered for a year.
  // (src/proxy.ts makes first-time visitors start in English.)
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});

// Labels shown in the language switcher.
export const localeLabels: Record<Locale, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  ms: { short: "BM", full: "Bahasa Melayu" },
  zh: { short: "中文", full: "中文" },
};
