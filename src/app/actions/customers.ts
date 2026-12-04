"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

// Admin tools for website customer accounts.

export async function setCustomerActive(id: string, active: boolean): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin.customers");
  await db.customer.update({ where: { id }, data: { active } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("updated") };
}

export async function resetCustomerPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin.customers");
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, message: t("passwordShort"), fieldErrors: { password: t("passwordShort") } };
  await db.customer.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  return { ok: true, message: t("passwordChanged") };
}
