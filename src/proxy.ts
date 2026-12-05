import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { CUSTOMER_COOKIE, SESSION_COOKIE, verifyCustomerSession, verifySession } from "./lib/session";

const intl = createIntlMiddleware(routing);
const locales = routing.locales.join("|");
const adminPath = new RegExp(`^/(${locales})/admin(/|$)`);
// The customer account area, except its login and register pages.
const accountPath = new RegExp(`^/(${locales})/account(?!/(login|register)(/|$))(/|$)`);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Quick gates. Every page and action also checks the login itself.
  const admin = pathname.match(adminPath);
  if (admin) {
    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `/${admin[1]}/login`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  const account = pathname.match(accountPath);
  if (account) {
    const session = await verifyCustomerSession(request.cookies.get(CUSTOMER_COOKIE)?.value);
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `/${account[1]}/account/login`;
      url.search = `?next=${encodeURIComponent(pathname.slice(account[1].length + 1) || "/account")}`;
      return NextResponse.redirect(url);
    }
  }

  // Start first-time visitors in English instead of guessing from their browser's
  // language. A language they pick from the menu is still remembered by next-intl.
  const headers = new Headers(request.headers);
  headers.set("accept-language", "en");
  return intl(new NextRequest(request, { headers }));
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension (images, icons...).
  matcher: ["/((?!api|_next|_netlify|.*\\..*).*)"],
};
