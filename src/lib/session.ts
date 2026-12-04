import { jwtVerify, SignJWT } from "jose";

// Signed session tokens stored in httpOnly cookies. No database access here,
// so this file can also be used by src/proxy.ts.
//
// Staff and customers use different cookies, and each token says which kind it is,
// so a customer token can never be accepted as a staff login (or the other way round).

export const SESSION_COOKIE = "inz_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const CUSTOMER_COOKIE = "inz_customer";
export const CUSTOMER_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type SessionPayload = { userId: string; role: "ADMIN" | "STAFF" };
export type CustomerPayload = { customerId: string };

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long.");
  }
  return new TextEncoder().encode(secret);
}

async function sign(claims: Record<string, string>, maxAge: number) {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secretKey());
}

async function verify(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

export async function signSession(payload: SessionPayload) {
  return sign({ typ: "staff", ...payload }, SESSION_MAX_AGE);
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  const payload = await verify(token);
  if (!payload || payload.typ !== "staff" || typeof payload.userId !== "string") return null;
  if (payload.role !== "ADMIN" && payload.role !== "STAFF") return null;
  return { userId: payload.userId, role: payload.role };
}

export async function signCustomerSession(payload: CustomerPayload) {
  return sign({ typ: "customer", ...payload }, CUSTOMER_MAX_AGE);
}

export async function verifyCustomerSession(token: string | undefined): Promise<CustomerPayload | null> {
  const payload = await verify(token);
  if (!payload || payload.typ !== "customer" || typeof payload.customerId !== "string") return null;
  return { customerId: payload.customerId };
}
