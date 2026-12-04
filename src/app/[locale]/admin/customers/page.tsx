import { Search } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/admin/page-header";
import { ResetPasswordDialog, ToggleActiveButton } from "@/components/admin/user-controls";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.customers" });
  return { title: t("title") };
}

export default async function CustomersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin();
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);

  const [t, common, format, customers] = await Promise.all([
    getTranslations("admin.customers"),
    getTranslations("admin.common"),
    getFormatter(),
    db.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ],
          }
        : {},
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        active: true,
        createdAt: true,
        _count: { select: { enquiries: true, wishlist: true } },
      },
    }),
  ]);

  return (
    <>
      <PageHeader title={t("title")} description={t("intro")} />

      <form role="search" className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone" aria-hidden="true" />
        <Input name="q" type="search" defaultValue={q} placeholder={t("search")} aria-label={t("search")} className="h-10 bg-white pl-9" />
      </form>

      {customers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-input bg-white px-6 py-14 text-center text-stone">{t("empty")}</div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("joined")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("activity")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("status")}</TableHead>
                <TableHead className="text-right"><span className="sr-only">{common("actions")}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c.id} className={c.active ? undefined : "opacity-60"}>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium text-black">{c.name}</p>
                    <p className="text-sm break-all text-stone">{c.email}</p>
                    {c.phone && <p className="text-sm text-stone">{c.phone}</p>}
                  </TableCell>
                  <TableCell className="hidden text-stone md:table-cell">
                    <time dateTime={c.createdAt.toISOString()}>{format.dateTime(c.createdAt, { dateStyle: "medium" })}</time>
                  </TableCell>
                  <TableCell className="hidden text-sm text-stone md:table-cell">
                    {t("enquiryCount", { count: c._count.enquiries })}, {t("savedCount", { count: c._count.wishlist })}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={c.active ? "secondary" : "outline"}>{c.active ? t("active") : t("inactive")}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <ResetPasswordDialog id={c.id} name={c.name} kind="customer" />
                      <ToggleActiveButton id={c.id} active={c.active} kind="customer" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
