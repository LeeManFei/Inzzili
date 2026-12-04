import { Pencil, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { deleteProduct } from "@/app/actions/products";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryIcon } from "@/components/category-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Prisma } from "@/generated/prisma/client";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth";
import { formatPrice, imageUrl, tr } from "@/lib/content";
import { db } from "@/lib/db";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.products" });
  return { title: t("title") };
}

export default async function AdminProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUser();
  const q = String((await searchParams).q ?? "").trim().slice(0, 80);

  const where: Prisma.ProductWhereInput = q
    ? {
        OR: [
          { nameEn: { contains: q, mode: "insensitive" } },
          { nameMs: { contains: q, mode: "insensitive" } },
          { nameZh: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [t, stock, products] = await Promise.all([
    getTranslations("admin"),
    getTranslations("stock"),
    db.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        sku: true,
        nameEn: true,
        nameMs: true,
        nameZh: true,
        priceSen: true,
        salePriceSen: true,
        stockStatus: true,
        published: true,
        featured: true,
        category: { select: { nameEn: true, nameMs: true, nameZh: true, icon: true } },
        images: { select: { imageId: true }, orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  return (
    <>
      <PageHeader
        title={t("products.title")}
        actions={
          <Button asChild>
            <Link href="/admin/products/new"><Plus /> {t("products.add")}</Link>
          </Button>
        }
      />

      <form method="get" role="search" className="mb-5 max-w-md">
        <label className="relative block">
          <span className="sr-only">{t("products.searchLabel")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone" aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("products.searchPlaceholder")}
            className="h-10 w-full rounded-md border border-input bg-white pr-3 pl-9 text-sm outline-none focus:border-brass"
          />
        </label>
      </form>

      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-input bg-white px-6 py-14 text-center text-stone">
          {q ? t("products.noResults", { q }) : t("products.empty")}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">{t("products.photo")}</TableHead>
                <TableHead>{t("products.name")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("products.category")}</TableHead>
                <TableHead>{t("products.price")}</TableHead>
                <TableHead className="hidden lg:table-cell">{t("products.stock")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("products.visibility")}</TableHead>
                <TableHead className="w-24 text-right"><span className="sr-only">{t("common.actions")}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => {
                const name = tr(p, "name", locale);
                const cover = p.images[0]?.imageId;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex size-14 items-center justify-center overflow-hidden rounded bg-brass-wash text-brass-deep/70">
                        {cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={imageUrl(cover, "thumb")} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <CategoryIcon name={p.category.icon} className="size-6" strokeWidth={1.4} />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[16rem] whitespace-normal">
                      <Link href={`/admin/products/${p.id}`} className="font-medium text-black hover:underline">
                        {name}
                      </Link>
                      {p.sku && <p className="text-xs text-stone">{p.sku}</p>}
                    </TableCell>
                    <TableCell className="hidden text-stone md:table-cell">{tr(p.category, "name", locale)}</TableCell>
                    <TableCell>
                      {p.priceSen == null ? (
                        <span className="text-stone">—</span>
                      ) : p.salePriceSen != null ? (
                        <span>
                          {formatPrice(p.salePriceSen)}
                          <span className="ml-1 text-xs text-stone line-through">{formatPrice(p.priceSen)}</span>
                        </span>
                      ) : (
                        formatPrice(p.priceSen)
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Badge variant={p.stockStatus === "IN_STOCK" ? "outline" : "secondary"}>{stock(p.stockStatus)}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={p.published ? "default" : "outline"}>
                          {p.published ? t("products.shown") : t("products.hidden")}
                        </Badge>
                        {p.featured && <Badge className="bg-brass text-black">{t("products.featured")}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end">
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`${t("common.edit")}: ${name}`} title={t("common.edit")}>
                          <Link href={`/admin/products/${p.id}`}><Pencil /></Link>
                        </Button>
                        <ConfirmDelete
                          label={`${t("common.delete")}: ${name}`}
                          title={t("products.deleteTitle")}
                          description={t("products.deleteText", { name })}
                          action={deleteProduct.bind(null, p.id)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
