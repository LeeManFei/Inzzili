import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { PasswordForm } from "@/components/admin/password-form";
import { requireUser } from "@/lib/auth";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.account" });
  return { title: t("title") };
}

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser();
  const t = await getTranslations("admin");

  return (
    <>
      <PageHeader title={t("account.title")} description={`${user.name}, ${user.email} (${t(`roles.${user.role}`)})`} />
      <div className="max-w-lg">
        <Panel title={t("account.changePassword")}>
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
