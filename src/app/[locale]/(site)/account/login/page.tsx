import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CustomerLoginForm } from "@/components/site/account-forms";
import { AccountShell } from "@/components/site/account-shell";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/content";
import { getCurrentCustomer, safeNext } from "@/lib/customer-auth";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return { title: t("login"), robots: { index: false } };
}

export default async function CustomerLoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const next = safeNext((await searchParams).next);
  if (await getCurrentCustomer()) redirect(`/${locale}${next}`);

  const [t, settings] = await Promise.all([getTranslations("account"), getSettings()]);
  const registerHref = next === "/account" ? "/account/register" : `/account/register?next=${encodeURIComponent(next)}`;

  return (
    <AccountShell
      title={t("loginTitle")}
      intro={t("loginIntro")}
      footer={
        <>
          <p>
            {t("noAccount")}{" "}
            <Link href={registerHref} className="font-semibold text-black underline decoration-brass underline-offset-4">
              {t("register")}
            </Link>
          </p>
          <p>
            <a href={whatsappLink(settings.whatsapp, "")} target="_blank" rel="noopener noreferrer" className="hover:text-black">
              {t("forgot")}
            </a>
          </p>
        </>
      }
    >
      <CustomerLoginForm next={next} />
    </AccountShell>
  );
}
