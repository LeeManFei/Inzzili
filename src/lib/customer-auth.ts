import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { db } from "./db";
import { CUSTOMER_COOKIE, CUSTOMER_MAX_AGE, signCustomerSession, verifyCustomerSession } from "./session";

export type CurrentCustomer = { id: string; name: string; email: string; phone: string };

export async function startCustomerSession(customerId: string) {
  const token = await signCustomerSession({ customerId });
  (await cookies()).set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: CUSTOMER_MAX_AGE,
  });
}

export async function endCustomerSession() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}

/** The logged-in customer, or null. Looked up on every request so deactivated accounts lose access. */
export const getCurrentCustomer = cache(async (): Promise<CurrentCustomer | null> => {
  const session = await verifyCustomerSession((await cookies()).get(CUSTOMER_COOKIE)?.value);
  if (!session) return null;
  const customer = await db.customer.findUnique({
    where: { id: session.customerId },
    select: { id: true, name: true, email: true, phone: true, active: true },
  });
  if (!customer || !customer.active) return null;
  return { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone };
});

/**
 * Only allows paths inside this site (like "/products/sofa"), so a crafted
 * ?next= link can't send people to another website after they log in.
 */
export function safeNext(raw: unknown, fallback = "/account") {
  const value = typeof raw === "string" ? raw : "";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return fallback;
  return value;
}

/** Use in customer pages. Sends visitors who aren't logged in to the customer login page. */
export async function requireCustomer(next = "/account"): Promise<CurrentCustomer> {
  const customer = await getCurrentCustomer();
  if (!customer) {
    const locale = await getLocale();
    redirect(`/${locale}/account/login?next=${encodeURIComponent(safeNext(next))}`);
  }
  return customer;
}
