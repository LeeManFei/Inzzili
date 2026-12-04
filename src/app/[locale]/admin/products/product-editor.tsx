import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { tr } from "@/lib/content";
import { db } from "@/lib/db";

const toAmount = (sen: number | null) => (sen == null ? "" : (sen / 100).toFixed(sen % 100 === 0 ? 0 : 2));

/** Shared by the "add product" and "edit product" pages. */
export async function ProductEditor({ locale, productId }: { locale: string; productId?: string }) {
  const [t, categories, product] = await Promise.all([
    getTranslations("admin.productForm"),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }] }),
    productId
      ? db.product.findUnique({
          where: { id: productId },
          include: { images: { orderBy: { sortOrder: "asc" }, select: { imageId: true } } },
        })
      : null,
  ]);

  const values: ProductFormValues = product
    ? {
        id: product.id,
        nameEn: product.nameEn,
        nameMs: product.nameMs,
        nameZh: product.nameZh,
        descriptionEn: product.descriptionEn,
        descriptionMs: product.descriptionMs,
        descriptionZh: product.descriptionZh,
        categoryId: product.categoryId,
        sku: product.sku ?? "",
        slug: product.slug,
        price: toAmount(product.priceSen),
        salePrice: toAmount(product.salePriceSen),
        material: product.material,
        dimensions: product.dimensions,
        colors: product.colors,
        stockStatus: product.stockStatus,
        published: product.published,
        featured: product.featured,
        imageIds: product.images.map((i) => i.imageId),
      }
    : {
        nameEn: "",
        nameMs: "",
        nameZh: "",
        descriptionEn: "",
        descriptionMs: "",
        descriptionZh: "",
        categoryId: "",
        sku: "",
        slug: "",
        price: "",
        salePrice: "",
        material: "",
        dimensions: "",
        colors: "",
        stockStatus: "IN_STOCK",
        published: true,
        featured: false,
        imageIds: [],
      };

  return (
    <>
      <PageHeader title={product ? t("editTitle") : t("newTitle")} description={product ? tr(product, "name", locale) : undefined} />
      <ProductForm values={values} categories={categories.map((c) => ({ id: c.id, name: tr(c, "name", locale) }))} />
    </>
  );
}
