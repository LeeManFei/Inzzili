"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { SETTING_KEYS } from "@/lib/settings";

const URL_KEYS = ["facebook", "instagram", "tiktok"];

export async function saveSettings(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin.settings");

  const values: Record<string, string> = {};
  const fieldErrors: Record<string, string> = {};
  for (const key of SETTING_KEYS) {
    const value = String(formData.get(key) ?? "").trim().slice(0, 500);
    if (URL_KEYS.includes(key) && value && !/^https:\/\/\S+$/.test(value)) fieldErrors[key] = "https://…";
    values[key] = value;
  }
  if (values.whatsapp.replace(/\D/g, "").length < 8) fieldErrors.whatsapp = t("whatsappHint");
  if (!values.address) fieldErrors.address = t("invalid");
  if (Object.keys(fieldErrors).length) return { ok: false, message: t("invalid"), fieldErrors };

  await db.$transaction(
    Object.entries(values).map(([key, value]) =>
      db.setting.upsert({ where: { key }, create: { key, value }, update: { value } }),
    ),
  );

  revalidatePath("/", "layout");
  return { ok: true, message: t("saved") };
}
