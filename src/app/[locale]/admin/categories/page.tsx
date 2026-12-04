import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { deleteCategory } from "@/app/actions/categories";
import { CategoryDialog } from "@/components/admin/category-dialog";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryIcon } from "@/components/category-icon";
import { requireAdmin } from "@/lib/auth";
import { tr } from "@/lib/content";
import { db } from "@/lib/db";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.categories" });
  return { title: t("title") };
}

export default async function CategoriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin();

  const [t, categories] = await Promise.all([
    getTranslations("admin"),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
      include: { _count: { select: { products: true } } },
    }),
  ]);
  const nextOrder = (categories.at(-1)?.sortOrder ?? 0) + 10;

  return (
    <>
      <PageHeader title={t("categories.title")} description={t("categories.intro")} actions={<CategoryDialog nextOrder={nextOrder} />} />

      {categories.length === 0 ? (
        <div className="rounded-lg border border-dashed border-input bg-white px-6 py-14 text-center text-stone">{t("categories.empty")}</div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {categories.map((c) => {
            const name = tr(c, "name", locale);
            return (
              <li key={c.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-brass text-black">
                  <CategoryIcon name={c.icon} className="size-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-black">{name}</p>
                  <p className="truncate text-sm text-stone">
                    {[c.nameEn, c.nameMs, c.nameZh].filter((n) => n && n !== name).join(" / ")}
                  </p>
                </div>
                <span className="hidden text-sm text-stone sm:block">{t("categories.count", { count: c._count.products })}</span>
                <span className="w-12 text-right text-sm text-stone tabular-nums" title={t("categories.order")}>{c.sortOrder}</span>
                <div className="flex">
                  <CategoryDialog category={c} />
                  <ConfirmDelete
                    label={`${t("common.delete")}: ${name}`}
                    title={t("categories.deleteTitle")}
                    description={t("categories.deleteText", { name })}
                    action={deleteCategory.bind(null, c.id)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
