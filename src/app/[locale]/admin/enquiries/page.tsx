import { MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { deleteEnquiry } from "@/app/actions/enquiries";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth";
import { tr, whatsappLink } from "@/lib/content";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

const STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.enquiries" });
  return { title: t("title") };
}

export default async function EnquiriesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser();
  const raw = (await searchParams).status;
  const status = STATUSES.find((s) => s === raw);

  const [t, statusLabel, format, enquiries, counts] = await Promise.all([
    getTranslations("admin"),
    getTranslations("admin.enquiryStatus"),
    getFormatter(),
    db.enquiry.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { product: { select: { slug: true, nameEn: true, nameMs: true, nameZh: true } } },
    }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const countFor = (s?: string) =>
    s ? (counts.find((c) => c.status === s)?._count ?? 0) : counts.reduce((sum, c) => sum + c._count, 0);

  const tabs = [{ value: undefined, label: t("enquiries.all") }, ...STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))];

  return (
    <>
      <PageHeader title={t("enquiries.title")} description={t("enquiries.intro")} />

      <nav className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.value === status;
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/admin/enquiries?status=${tab.value}` : "/admin/enquiries"}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm",
                active ? "border-black bg-black text-white" : "border-line bg-white text-black hover:border-brass",
              )}
            >
              {tab.label}
              <span className={cn("tabular-nums", active ? "text-white/70" : "text-stone")}>{countFor(tab.value)}</span>
            </Link>
          );
        })}
      </nav>

      {enquiries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-input bg-white px-6 py-14 text-center text-stone">{t("enquiries.empty")}</div>
      ) : (
        <ul className="space-y-3">
          {enquiries.map((e) => (
            <li key={e.id} className={cn("rounded-lg border bg-white p-4 sm:p-5", e.status === "NEW" ? "border-brass" : "border-line")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-black">
                    {e.name}
                    {e.customerId && <Badge variant="outline" className="ml-2 border-brass text-brass-deep">{t("enquiries.registered")}</Badge>}
                  </p>
                  <p className="text-sm text-stone">
                    <time dateTime={e.createdAt.toISOString()} title={format.dateTime(e.createdAt, { dateStyle: "medium", timeStyle: "short" })}>
                      {format.relativeTime(e.createdAt)}
                    </time>
                    <span className="ml-3">{localeLabels[e.locale as Locale]?.full ?? e.locale}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <EnquiryStatusSelect id={e.id} status={e.status} label={t("enquiries.status")} />
                  {user.role === "ADMIN" && (
                    <ConfirmDelete
                      label={`${t("common.delete")}: ${e.name}`}
                      title={t("enquiries.deleteTitle")}
                      description={t("enquiries.deleteText", { name: e.name })}
                      action={deleteEnquiry.bind(null, e.id)}
                    />
                  )}
                </div>
              </div>

              <p className="mt-3 text-sm text-brass-deep">
                {e.product ? (
                  <Link href={`/products/${e.product.slug}`} target="_blank" className="underline underline-offset-2">
                    {tr(e.product, "name", locale)}
                  </Link>
                ) : (
                  t("enquiries.general")
                )}
              </p>
              <p className="mt-2 max-w-prose whitespace-pre-line text-black">{e.message}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={whatsappLink(e.phone, t("enquiries.replyText", { name: e.name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-whatsapp px-3 text-sm font-medium text-white hover:bg-[#1a8a4a]"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> {t("enquiries.whatsapp")}
                </a>
                <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-sm hover:border-brass">
                  <Phone className="size-4" aria-hidden="true" /> {e.phone}
                </a>
                {e.email && (
                  <a href={`mailto:${e.email}`} className="inline-flex h-9 items-center rounded-md border border-line px-3 text-sm break-all hover:border-brass">
                    {e.email}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
