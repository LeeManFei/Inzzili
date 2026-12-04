import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth";
import { tr } from "@/lib/content";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.dashboard" });
  return { title: t("title") };
}

export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [t, status, format, published, hidden, newCount, monthCount, recent] = await Promise.all([
    getTranslations("admin.dashboard"),
    getTranslations("admin.enquiryStatus"),
    getFormatter(),
    db.product.count({ where: { published: true } }),
    db.product.count({ where: { published: false } }),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.count({ where: { createdAt: { gte: monthStart } } }),
    db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { product: { select: { nameEn: true, nameMs: true, nameZh: true } } },
    }),
  ]);

  const stats = [
    { label: t("newEnquiries"), value: newCount, href: "/admin/enquiries?status=NEW", highlight: newCount > 0 },
    { label: t("monthEnquiries"), value: monthCount, href: "/admin/enquiries" },
    { label: t("published"), value: published, href: "/admin/products" },
    { label: t("hidden"), value: hidden, href: "/admin/products" },
  ];

  return (
    <>
      <PageHeader
        title={t("greeting", { name: user.name })}
        actions={
          <Button asChild>
            <Link href="/admin/products/new"><Plus /> {t("addProduct")}</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={cn(
              "rounded-lg border bg-white p-5 transition-colors hover:border-brass",
              s.highlight ? "border-brass" : "border-line",
            )}
          >
            <p className="text-sm text-stone">{s.label}</p>
            <p className="mt-2 text-4xl font-semibold text-black tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <Panel title={t("recent")}>
          {recent.length === 0 ? (
            <p className="text-stone">{t("noEnquiries")}</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((e) => (
                <li key={e.id} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-medium text-black">
                      {e.name} <span className="ml-2 font-normal text-stone">{e.phone}</span>
                    </p>
                    {e.product && <p className="text-sm text-brass-deep">{tr(e.product, "name", locale)}</p>}
                    <p className="mt-1 line-clamp-2 text-sm text-stone">{e.message}</p>
                  </div>
                  <div className="text-right text-sm">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                        e.status === "NEW" ? "bg-brass text-black" : "bg-muted text-stone",
                      )}
                    >
                      {status(e.status)}
                    </span>
                    <p className="mt-1 text-stone">{format.relativeTime(e.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {recent.length > 0 && (
            <Link href="/admin/enquiries" className="mt-5 inline-block font-medium text-black underline decoration-brass underline-offset-4">
              {t("allEnquiries")}
            </Link>
          )}
        </Panel>
      </div>
    </>
  );
}
