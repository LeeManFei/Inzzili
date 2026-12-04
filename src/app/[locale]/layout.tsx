import type { Metadata } from "next";
import { Albert_Sans, Young_Serif } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/content";
import "../globals.css";

const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert", display: "swap" });
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young", display: "swap" });

// Pages read from the database on every visit, so changes in the admin show up immediately.
export const dynamic = "force-dynamic";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("title"), template: `%s | ${t("title")}` },
    description: t("description"),
    openGraph: { siteName: t("title"), images: ["/logo.png"], locale, type: "website" },
    alternates: { languages: { en: "/en", ms: "/ms", zh: "/zh" } },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${albert.variable} ${young.variable}`}>
      <body className="min-h-dvh font-sans">
        <NextIntlClientProvider>
          {children}
          <Toaster position="top-center" richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
