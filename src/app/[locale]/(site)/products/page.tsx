import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SectionHeading } from "@/components/site/brand-rule";
import { AutoSubmitSelect } from "@/components/site/auto-submit-select";
import { ProductCard } from "@/components/site/product-card";
import type { Prisma } from "@/generated/prisma/client";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/content";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;
const SORTS = ["new", "price-asc", "price-desc"] as const;
type Sort = (typeof SORTS)[number];

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "products" });
  return { title: t("title"), description: t("intro") };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;

  const q = one(sp.q).slice(0, 80);
  const categorySlug = one(sp.category);
  const sort: Sort = (SORTS as readonly string[]).includes(one(sp.sort)) ? (one(sp.sort) as Sort) : "new";
  const page = Math.max(1, Number.parseInt(one(sp.page), 10) || 1);

  const where: Prisma.ProductWhereInput = {
    published: true,
    ...(categorySlug && { category: { slug: categorySlug } }),
    ...(q && {
      OR: [
        { nameEn: { contains: q, mode: "insensitive" } },
        { nameMs: { contains: q, mode: "insensitive" } },
        { nameZh: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { material: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price-asc"
      ? [{ priceSen: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }]
      : sort === "price-desc"
        ? [{ priceSen: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }];

  const [t, categories, total, products] = await Promise.all([
    getTranslations("products"),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }] }),
    db.product.count({ where }),
    db.product.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: cardSelect }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const href = (changes: Partial<Record<"q" | "category" | "sort" | "page", string>>) => {
    const next = new URLSearchParams();
    const merged = { q, category: categorySlug, sort: sort === "new" ? "" : sort, page: "", ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:pt-16">
      <SectionHeading as="h1">{activeCategory ? tr(activeCategory, "name", locale) : t("title")}</SectionHeading>
      <p className="mt-4 max-w-2xl text-lg text-stone">{t("intro")}</p>

      {/* Categories */}
      <nav aria-label={t("categoriesLabel")} className="-mx-5 mt-10 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-2 pb-1 sm:flex-wrap">
          {[{ slug: "", label: t("all") }, ...categories.map((c) => ({ slug: c.slug, label: tr(c, "name", locale) }))].map(
            (item) => {
              const active = item.slug === (activeCategory?.slug ?? "");
              return (
                <li key={item.slug || "all"} className="shrink-0">
                  <Link
                    href={href({ category: item.slug })}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
                      active ? "border-black bg-black text-white" : "border-line bg-white text-black hover:border-brass",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            },
          )}
        </ul>
      </nav>

      {/* Search and sort */}
      <form action="" method="get" role="search" className="mt-6 flex flex-col gap-3 border-y border-line py-4 sm:flex-row sm:items-center">
        {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
        <label className="relative flex-1">
          <span className="sr-only">{t("searchLabel")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone" aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("searchPlaceholder")}
            className="h-11 w-full rounded-md border border-input bg-white pr-3 pl-9 text-base outline-none focus:border-brass"
          />
        </label>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-stone">
            <span className="whitespace-nowrap">{t("sort")}</span>
            <AutoSubmitSelect
              name="sort"
              defaultValue={sort}
              className="h-11 rounded-md border border-input bg-white px-3 text-base text-black outline-none focus:border-brass"
            >
              <option value="new">{t("sortNew")}</option>
              <option value="price-asc">{t("sortPriceAsc")}</option>
              <option value="price-desc">{t("sortPriceDesc")}</option>
            </AutoSubmitSelect>
          </label>
          <button type="submit" className="h-11 rounded-md bg-black px-5 font-semibold text-white hover:bg-black/85">
            {t("search")}
          </button>
        </div>
      </form>

      <p className="mt-6 text-sm text-stone" aria-live="polite">{t("results", { count: total })}</p>

      {products.length > 0 ? (
        <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-md bg-brass-wash px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-black">{t("emptyTitle")}</h2>
          <p className="mt-2 text-stone">{t("emptyText")}</p>
          <Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-md bg-black px-5 font-semibold text-white">
            {t("clear")}
          </Link>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-16 flex items-center justify-between border-t border-line pt-6" aria-label={t("page", { page, total: totalPages })}>
          {page > 1 ? (
            <Link href={href({ page: String(page - 1) })} className="inline-flex items-center gap-1 font-medium text-black hover:text-brass-deep">
              <ChevronLeft className="size-4" aria-hidden="true" /> {t("prev")}
            </Link>
          ) : <span />}
          <span className="text-sm text-stone">{t("page", { page, total: totalPages })}</span>
          {page < totalPages ? (
            <Link href={href({ page: String(page + 1) })} className="inline-flex items-center gap-1 font-medium text-black hover:text-brass-deep">
              {t("next")} <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
