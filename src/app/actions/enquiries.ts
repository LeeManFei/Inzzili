"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
type Status = (typeof STATUSES)[number];

export async function setEnquiryStatus(id: string, status: Status): Promise<ActionResult> {
  await requireUser();
  const t = await getTranslations("admin");
  if (!STATUSES.includes(status)) return { ok: false, message: t("common.error") };
  await db.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("enquiries.statusSaved") };
}

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  await requireAdmin();
  const t = await getTranslations("admin");
  await db.enquiry.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true, message: t("enquiries.deleted") };
}
