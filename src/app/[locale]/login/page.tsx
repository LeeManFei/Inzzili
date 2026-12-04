import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BrandRule } from "@/components/site/brand-rule";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "login" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LoginPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (await getCurrentUser()) redirect(`/${locale}/admin`);
  const t = await getTranslations("login");

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden items-center justify-center bg-black lg:flex">
        <Image src="/logo.png" alt="" width={360} height={360} className="rounded-full" priority />
      </div>
      <div className="flex flex-col px-6 py-10 sm:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-stone hover:text-black">{t("back")}</Link>
          <LanguageSwitcher />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <Image src="/logo.png" alt="" width={88} height={88} className="mb-8 rounded-full lg:hidden" priority />
          <BrandRule />
          <h1 className="mt-4 font-display text-4xl text-black">{t("title")}</h1>
          <p className="mt-2 mb-8 text-stone">{t("intro")}</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
