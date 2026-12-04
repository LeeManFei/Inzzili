"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const MIN_PASSWORD = 8;

export async function createUser(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin.users");

  const parsed = z
    .object({
      name: z.string().trim().min(1).max(100),
      email: z.email().trim().toLowerCase().max(200),
      role: z.enum(["ADMIN", "STAFF"]),
    })
    .safeParse({ name: formData.get("name"), email: String(formData.get("email") ?? "").trim(), role: formData.get("role") });
  const password = String(formData.get("password") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = t("invalid");
  }
  if (password.length < MIN_PASSWORD) fieldErrors.password = t("passwordShort");
  if (!parsed.success || Object.keys(fieldErrors).length) return { ok: false, message: t("invalid"), fieldErrors };

  if (await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } })) {
    return { ok: false, message: t("emailTaken"), fieldErrors: { email: t("emailTaken") } };
  }

  await db.user.create({ data: { ...parsed.data, passwordHash: await bcrypt.hash(password, 12) } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("created") };
}

export async function setUserActive(id: string, active: boolean): Promise<ActionResult> {
  const me = await requireAdmin();
  const t = await getTranslations("admin.users");
  if (id === me.id) return { ok: false, message: t("cannotSelf") };
  await db.user.update({ where: { id }, data: { active } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("updated") };
}

export async function setUserRole(id: string, role: "ADMIN" | "STAFF"): Promise<ActionResult> {
  const me = await requireAdmin();
  const t = await getTranslations("admin.users");
  if (id === me.id) return { ok: false, message: t("cannotSelf") };
  if (role !== "ADMIN" && role !== "STAFF") return { ok: false, message: t("invalid") };
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("updated") };
}

export async function resetUserPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin.users");
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { ok: false, message: t("passwordShort"), fieldErrors: { password: t("passwordShort") } };
  await db.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  return { ok: true, message: t("passwordChanged") };
}

/** Any logged-in user changing their own password. */
export async function changeOwnPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const t = await getTranslations("admin.account");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("new") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD) return { ok: false, message: t("short"), fieldErrors: { new: t("short") } };
  if (next !== confirm) return { ok: false, message: t("mismatch"), fieldErrors: { confirm: t("mismatch") } };

  const user = await db.user.findUnique({ where: { id: me.id }, select: { passwordHash: true } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { ok: false, message: t("wrongCurrent"), fieldErrors: { current: t("wrongCurrent") } };
  }
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true, message: t("saved") };
}
