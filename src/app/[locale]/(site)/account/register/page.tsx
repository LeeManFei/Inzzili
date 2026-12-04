import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CustomerRegisterForm } from "@/components/site/account-forms";
import { AccountShell } from "@/components/site/account-shell";
import { Link } from "@/i18n/navigation";
import { getCurrentCustomer, safeNext } from "@/lib/customer-auth";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return { title: t("register"), robots: { index: false } };
}

export default async function CustomerRegisterPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const next = safeNext((await searchParams).next);
  if (await getCurrentCustomer()) redirect(`/${locale}${next}`);

  const t = await getTranslations("account");
  const loginHref = next === "/account" ? "/account/login" : `/account/login?next=${encodeURIComponent(next)}`;

  return (
    <AccountShell
      title={t("registerTitle")}
      intro={t("registerIntro")}
      footer={
        <p>
          {t("haveAccount")}{" "}
          <Link href={loginHref} className="font-semibold text-black underline decoration-brass underline-offset-4">
            {t("login")}
          </Link>
        </p>
      }
    >
      <CustomerRegisterForm next={next} />
    </AccountShell>
  );
}
