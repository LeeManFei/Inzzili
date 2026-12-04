"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { CATEGORY_ICON_KEYS } from "@/components/category-icon";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/content";
import { db } from "@/lib/db";

const schema = z.object({
  id: z.string().optional(),
  nameEn: z.string().trim().min(1).max(80),
  nameMs: z.string().trim().max(80),
  nameZh: z.string().trim().max(80),
  icon: z.enum(CATEGORY_ICON_KEYS as [string, ...string[]]),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export async function saveCategory(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin");
  const get = (k: string) => String(formData.get(k) ?? "");

  const parsed = schema.safeParse({
    id: get("id") || undefined,
    nameEn: get("nameEn"),
    nameMs: get("nameMs"),
    nameZh: get("nameZh"),
    icon: get("icon") || "sofa",
    sortOrder: get("sortOrder") || "0",
  });
  if (!parsed.success) {
    return { ok: false, message: t("common.error"), fieldErrors: { nameEn: t("categories.nameRequired") } };
  }
  const { id, ...data } = parsed.data;

  if (id) {
    await db.category.update({ where: { id }, data });
  } else {
    const slug = slugify(data.nameEn);
    if (await db.category.findUnique({ where: { slug }, select: { id: true } })) {
      return { ok: false, message: t("categories.slugTaken"), fieldErrors: { nameEn: t("categories.slugTaken") } };
    }
    await db.category.create({ data: { ...data, slug } });
  }

  revalidatePath("/", "layout");
  return { ok: true, message: t("categories.saved") };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin");
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return { ok: false, message: t("categories.inUse", { count }) };
  await db.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("categories.deleted") };
}
