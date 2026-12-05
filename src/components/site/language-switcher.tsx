"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Shows only the current language. The other languages appear when it's clicked,
 * and choosing one opens the same page in that language.
 */
export function LanguageSwitcher({
  className,
  inverted = false,
  align = "end",
}: {
  className?: string;
  inverted?: boolean;
  align?: "start" | "end";
}) {
  const t = useTranslations("nav");
  const current = useLocale() as Locale;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const href = query ? `${pathname}?${query}` : pathname;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${t("language")}: ${localeLabels[current].full}`}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brass",
          inverted
            ? "text-white/80 hover:bg-white/10 hover:text-white data-[state=open]:bg-white/10"
            : "text-stone hover:bg-brass-wash hover:text-black data-[state=open]:bg-brass-wash data-[state=open]:text-black",
          className,
        )}
      >
        <Globe className="size-4" aria-hidden="true" />
        <span>{localeLabels[current].short}</span>
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-44 bg-white p-1">
        {locales.map((locale) => (
          <DropdownMenuItem key={locale} asChild className="cursor-pointer px-3 py-2 text-[0.95rem] focus:bg-brass-wash">
            <Link
              href={href}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className={cn("flex w-full items-center justify-between gap-4", locale === current ? "font-semibold text-black" : "text-stone")}
            >
              {localeLabels[locale].full}
              {locale === current && <Check className="size-4 text-brass-deep" aria-hidden="true" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
