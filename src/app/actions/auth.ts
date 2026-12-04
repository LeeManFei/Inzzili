"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { endSession, startSession } from "@/lib/auth";
import { db } from "@/lib/db";

export type LoginState = { error: boolean };

// Compared against when the email doesn't exist, so both cases take the same time.
let dummyHash: Promise<string> | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  if (!user) {
    dummyHash ??= bcrypt.hash("not-a-real-password", 10);
    await bcrypt.compare(password, await dummyHash);
    return { error: true };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid || !user.active) return { error: true };

  await startSession({ id: user.id, role: user.role });
  redirect(`/${await getLocale()}/admin`);
}

export async function logout() {
  await endSession();
  redirect(`/${await getLocale()}/login`);
}
