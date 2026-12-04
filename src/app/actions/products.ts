"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { slugify } from "@/lib/content";
import { db } from "@/lib/db";

const STOCK = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "PRE_ORDER"] as const;

/** "1,299.90" -> 129990 sen. Empty -> null. Invalid -> undefined. */
function parsePrice(raw: FormDataEntryValue | null): number | null | undefined {
  const value = String(raw ?? "").replace(/[,\sRMrm]/g, "");
  if (!value) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return undefined;
  return Math.round(Number.parseFloat(value) * 100);
}

const text = (max: number) => z.string().trim().max(max);

const schema = z.object({
  id: z.string().optional(),
  nameEn: text(160).min(1),
  nameMs: text(160),
  nameZh: text(160),
  descriptionEn: text(5000),
  descriptionMs: text(5000),
  descriptionZh: text(5000),
  categoryId: z.string().min(1),
  sku: text(60),
  slug: text(100),
  material: text(200),
  dimensions: text(200),
  colors: text(300),
  stockStatus: z.enum(STOCK),
  published: z.boolean(),
  featured: z.boolean(),
  imageIds: z.array(z.string().max(40)).max(20),
});

export async function saveProduct(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireUser();
  const t = await getTranslations("admin.productForm");

  const field = (name: string) => String(formData.get(name) ?? "");
  let imageIds: unknown = [];
  try {
    imageIds = JSON.parse(field("imageIds") || "[]");
  } catch {
    imageIds = [];
  }

  const parsed = schema.safeParse({
    id: field("id") || undefined,
    nameEn: field("nameEn"),
    nameMs: field("nameMs"),
    nameZh: field("nameZh"),
    descriptionEn: field("descriptionEn"),
    descriptionMs: field("descriptionMs"),
    descriptionZh: field("descriptionZh"),
    categoryId: field("categoryId"),
    sku: field("sku"),
    slug: field("slug"),
    material: field("material"),
    dimensions: field("dimensions"),
    colors: field("colors"),
    stockStatus: field("stockStatus") || "IN_STOCK",
    published: formData.get("published") === "on",
    featured: formData.get("featured") === "on",
    imageIds,
  });

  const fieldErrors: Record<string, string> = {};
  const priceSen = parsePrice(formData.get("price"));
  const salePriceSen = parsePrice(formData.get("salePrice"));
  if (priceSen === undefined) fieldErrors.price = t("priceInvalid");
  if (salePriceSen === undefined) fieldErrors.salePrice = t("priceInvalid");
  if (priceSen != null && salePriceSen != null && salePriceSen >= priceSen) fieldErrors.salePrice = t("saleHigher");

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (key === "nameEn") fieldErrors.nameEn = t("nameRequired");
      else if (key === "categoryId") fieldErrors.categoryId = t("categoryRequired");
      else fieldErrors[key] ??= t("invalid");
    }
  }
  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: t("invalid"), fieldErrors };
  }

  const data = parsed.data;
  const id = data.id;

  const category = await db.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) return { ok: false, message: t("invalid"), fieldErrors: { categoryId: t("categoryRequired") } };

  // Item code must be unique.
  const sku = data.sku || null;
  if (sku) {
    const clash = await db.product.findFirst({ where: { sku, NOT: id ? { id } : undefined }, select: { id: true } });
    if (clash) return { ok: false, message: t("invalid"), fieldErrors: { sku: t("skuTaken") } };
  }

  // Web address: use the one typed in, or keep the current one, or create one from the English name.
  const existing = id ? await db.product.findUnique({ where: { id }, select: { slug: true } }) : null;
  if (id && !existing) return { ok: false, message: t("invalid") };
  let slug: string;
  if (data.slug) {
    slug = slugify(data.slug);
    const clash = await db.product.findFirst({ where: { slug, NOT: id ? { id } : undefined }, select: { id: true } });
    if (clash) return { ok: false, message: t("invalid"), fieldErrors: { slug: t("slugTaken") } };
  } else if (existing) {
    slug = existing.slug;
  } else {
    const base = slugify(data.nameEn);
    slug = base;
    for (let n = 2; await db.product.findUnique({ where: { slug }, select: { id: true } }); n++) slug = `${base}-${n}`;
  }

  // Only keep photos that really exist.
  const validImages = await db.image.findMany({ where: { id: { in: data.imageIds } }, select: { id: true } });
  const validSet = new Set(validImages.map((i) => i.id));
  const orderedImageIds = [...new Set(data.imageIds)].filter((imageId) => validSet.has(imageId));

  const values = {
    slug,
    sku,
    nameEn: data.nameEn,
    nameMs: data.nameMs,
    nameZh: data.nameZh,
    descriptionEn: data.descriptionEn,
    descriptionMs: data.descriptionMs,
    descriptionZh: data.descriptionZh,
    categoryId: data.categoryId,
    priceSen,
    salePriceSen,
    material: data.material,
    dimensions: data.dimensions,
    colors: data.colors,
    stockStatus: data.stockStatus,
    published: data.published,
    featured: data.featured,
  };

  const savedId = await db.$transaction(async (tx) => {
    let productId: string;
    let removedImageIds: string[] = [];
    if (id) {
      const before = await tx.productImage.findMany({ where: { productId: id }, select: { imageId: true } });
      removedImageIds = before.map((b) => b.imageId).filter((imageId) => !validSet.has(imageId) || !orderedImageIds.includes(imageId));
      await tx.product.update({ where: { id }, data: values });
      await tx.productImage.deleteMany({ where: { productId: id } });
      productId = id;
    } else {
      productId = (await tx.product.create({ data: values, select: { id: true } })).id;
    }
    if (orderedImageIds.length) {
      await tx.productImage.createMany({
        data: orderedImageIds.map((imageId, sortOrder) => ({ productId, imageId, sortOrder })),
      });
    }
    if (removedImageIds.length) await tx.image.deleteMany({ where: { id: { in: removedImageIds } } });
    return productId;
  });

  revalidatePath("/", "layout");
  return { ok: true, message: t("saved"), id: savedId };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireUser();
  const t = await getTranslations("admin");

  const product = await db.product.findUnique({ where: { id }, select: { images: { select: { imageId: true } } } });
  if (!product) return { ok: false, message: t("common.error") };

  await db.$transaction([
    db.product.delete({ where: { id } }),
    db.image.deleteMany({ where: { id: { in: product.images.map((i) => i.imageId) } } }),
  ]);

  revalidatePath("/", "layout");
  return { ok: true, message: t("products.deleted") };
}
