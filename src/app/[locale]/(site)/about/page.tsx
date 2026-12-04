import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SectionHeading } from "@/components/site/brand-rule";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title"), description: t("lead") };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");

  return (
    <div className="mx-auto grid max-w-7xl gap-14 px-5 pt-12 pb-24 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-20 lg:pt-20">
      <div className="relative mx-auto w-full max-w-md lg:order-2">
        <Image src="/logo.png" alt={t("title")} width={512} height={512} className="h-auto w-full" />
      </div>
      <div className="max-w-2xl">
        <SectionHeading as="h1">{t("title")}</SectionHeading>
        <p className="mt-8 font-display text-2xl leading-snug text-black">{t("lead")}</p>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-stone">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
        </div>
        <Link href="/products" className="mt-10 inline-flex h-12 items-center rounded-md bg-black px-6 font-semibold text-white hover:bg-black/85">
          {t("cta")}
        </Link>
      </div>
    </div>
  );
}
