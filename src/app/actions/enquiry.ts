"use server";

import { getLocale } from "next-intl/server";
import { z } from "zod";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { db } from "@/lib/db";

export type EnquiryField = "name" | "phone" | "email" | "message";
export type EnquiryErrorKey = "nameRequired" | "phoneInvalid" | "emailInvalid" | "messageRequired";
export type EnquiryState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<EnquiryField, EnquiryErrorKey>>;
};

const schema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(100, "nameRequired"),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, "phoneInvalid"),
  email: z.union([z.literal(""), z.email("emailInvalid").max(200, "emailInvalid")]),
  message: z.string().trim().min(2, "messageRequired").max(3000, "messageRequired"),
});

/** Saves a customer enquiry from the contact page or a product page. */
export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  // Hidden field that people never see. Bots that fill it in are quietly ignored.
  if (String(formData.get("website") ?? "") !== "") return { status: "success" };

  const parsed = schema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: String(formData.get("email") ?? "").trim(),
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    const errors: EnquiryState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as EnquiryField;
      const key = field === "email" ? "emailInvalid" : (issue.message as EnquiryErrorKey);
      errors[field] ??= key;
    }
    return { status: "error", errors };
  }

  const rawProductId = String(formData.get("productId") ?? "");
  const product = rawProductId
    ? await db.product.findUnique({ where: { id: rawProductId }, select: { id: true } })
    : null;

  // Logged-in customers see their enquiries on their account page.
  const customer = await getCurrentCustomer();

  await db.enquiry.create({
    data: { ...parsed.data, productId: product?.id ?? null, customerId: customer?.id ?? null, locale: await getLocale() },
  });

  return { status: "success" };
}
