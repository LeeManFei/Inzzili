"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import {
  endCustomerSession,
  getCurrentCustomer,
  requireCustomer,
  safeNext,
  startCustomerSession,
} from "@/lib/customer-auth";
import { db } from "@/lib/db";

const MIN_PASSWORD = 8;
const PHONE = /^\+?[\d\s()-]{7,20}$/;

// Compared against when the email doesn't exist, so both cases take the same time.
let dummyHash: Promise<string> | undefined;

export async function registerCustomer(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const t = await getTranslations("account.errors");
  const get = (k: string) => String(formData.get(k) ?? "");

  // Hidden field people never see; bots that fill it in are ignored.
  if (get("website")) return { ok: false, message: t("form") };

  const name = get("name").trim();
  const email = get("email").trim().toLowerCase();
  const phone = get("phone").trim();
  const password = get("password");
  const confirm = get("confirm");

  const fieldErrors: Record<string, string> = {};
  if (!name || name.length > 100) fieldErrors.name = t("nameRequired");
  if (!z.email().max(200).safeParse(email).success) fieldErrors.email = t("emailInvalid");
  if (!PHONE.test(phone)) fieldErrors.phone = t("phoneInvalid");
  if (password.length < MIN_PASSWORD) fieldErrors.password = t("passwordShort");
  else if (password !== confirm) fieldErrors.confirm = t("passwordMismatch");
  if (Object.keys(fieldErrors).length) return { ok: false, message: t("form"), fieldErrors };

  if (await db.customer.findUnique({ where: { email }, select: { id: true } })) {
    return { ok: false, message: t("emailTaken"), fieldErrors: { email: t("emailTaken") } };
  }

  const customer = await db.customer.create({
    data: { name, email, phone, passwordHash: await bcrypt.hash(password, 12) },
    select: { id: true },
  });
  await startCustomerSession(customer.id);
  redirect(`/${await getLocale()}${safeNext(get("next"))}`);
}

export async function loginCustomer(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const t = await getTranslations("account");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const customer = email ? await db.customer.findUnique({ where: { email } }) : null;
  if (!customer) {
    dummyHash ??= bcrypt.hash("not-a-real-password", 10);
    await bcrypt.compare(password, await dummyHash);
    return { ok: false, message: t("loginError") };
  }
  if (!(await bcrypt.compare(password, customer.passwordHash)) || !customer.active) {
    return { ok: false, message: t("loginError") };
  }

  await startCustomerSession(customer.id);
  redirect(`/${await getLocale()}${safeNext(formData.get("next"))}`);
}

export async function logoutCustomer() {
  await endCustomerSession();
  redirect(`/${await getLocale()}`);
}

export async function updateCustomerProfile(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const me = await requireCustomer();
  const t = await getTranslations("account");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (!name || name.length > 100) fieldErrors.name = t("errors.nameRequired");
  if (!PHONE.test(phone)) fieldErrors.phone = t("errors.phoneInvalid");
  if (Object.keys(fieldErrors).length) return { ok: false, message: t("errors.form"), fieldErrors };

  await db.customer.update({ where: { id: me.id }, data: { name, phone } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("profileSaved") };
}

export async function changeCustomerPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const me = await requireCustomer();
  const t = await getTranslations("account");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("new") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD) return { ok: false, message: t("errors.passwordShort"), fieldErrors: { new: t("errors.passwordShort") } };
  if (next !== confirm) return { ok: false, message: t("errors.passwordMismatch"), fieldErrors: { confirm: t("errors.passwordMismatch") } };

  const customer = await db.customer.findUnique({ where: { id: me.id }, select: { passwordHash: true } });
  if (!customer || !(await bcrypt.compare(current, customer.passwordHash))) {
    return { ok: false, message: t("errors.wrongCurrent"), fieldErrors: { current: t("errors.wrongCurrent") } };
  }
  await db.customer.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true, message: t("passwordChanged") };
}

/** Adds or removes a product from the logged-in customer's saved list. */
export async function toggleWishlist(productId: string): Promise<{ ok: boolean; saved: boolean; message: string }> {
  const t = await getTranslations("account");
  const me = await getCurrentCustomer();
  if (!me) return { ok: false, saved: false, message: t("loginError") };

  const where = { customerId_productId: { customerId: me.id, productId } };
  const existing = await db.wishlistItem.findUnique({ where, select: { id: true } });
  if (existing) {
    await db.wishlistItem.delete({ where });
    revalidatePath("/", "layout");
    return { ok: true, saved: false, message: t("removedFromWishlist") };
  }

  const product = await db.product.findFirst({ where: { id: productId, published: true }, select: { id: true } });
  if (!product) return { ok: false, saved: false, message: t("errors.form") };
  await db.wishlistItem.create({ data: { customerId: me.id, productId } });
  revalidatePath("/", "layout");
  return { ok: true, saved: true, message: t("addedToWishlist") };
}
