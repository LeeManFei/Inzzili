"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, locales } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const href = query ? `${pathname}?${query}` : pathname;

  return (
    <nav aria-label={t("language")} className={cn("flex items-center", className)}>
      {locales.map((locale, i) => (
        <span key={locale} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className={cn("mx-1.5 h-3.5 w-px", inverted ? "bg-white/30" : "bg-line")} />
          )}
          <Link
            href={href}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={locale === current ? "true" : undefined}
            title={localeLabels[locale].full}
            className={cn(
              "rounded px-1 py-1 text-sm transition-colors",
              locale === current
                ? cn("font-semibold underline decoration-brass decoration-2 underline-offset-[6px]", inverted ? "text-white" : "text-black")
                : inverted
                  ? "text-white/70 hover:text-white"
                  : "text-stone hover:text-black",
            )}
          >
            {localeLabels[locale].short}
          </Link>
        </span>
      ))}
    </nav>
  );
}
