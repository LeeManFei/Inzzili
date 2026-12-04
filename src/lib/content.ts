import type { Locale } from "@/i18n/routing";

const suffix: Record<Locale, "En" | "Ms" | "Zh"> = { en: "En", ms: "Ms", zh: "Zh" };

type Localized<B extends string> = Record<`${B}En` | `${B}Ms` | `${B}Zh`, string>;

/**
 * Picks the field for the current language, e.g. tr(product, "name", "zh") reads product.nameZh.
 * Falls back to English when the translation is empty.
 */
export function tr<B extends string>(record: Localized<B>, base: B, locale: string): string {
  const s = suffix[locale as Locale] ?? "En";
  const value = record[`${base}${s}` as `${B}En`];
  return value && value.trim() ? value : record[`${base}En` as `${B}En`];
}

export function formatPrice(sen: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: sen % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(sen / 100);
}

/** Builds a wa.me link. Accepts local numbers like 012-345 6789 and adds Malaysia's 60 prefix. */
export function whatsappLink(number: string, text?: string) {
  let digits = number.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `6${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function slugify(input: string) {
  return (
    input
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "item"
  );
}

export function siteUrl() {
  // Netlify sets URL automatically; SITE_URL lets you override it once you buy a domain.
  return (process.env.SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/$/, "");
}

export function imageUrl(imageId: string, size: "thumb" | "full" = "full") {
  return size === "thumb" ? `/api/images/${imageId}?size=thumb` : `/api/images/${imageId}`;
}
