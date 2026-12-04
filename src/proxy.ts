import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { SESSION_COOKIE, verifySession } from "./lib/session";

const intl = createIntlMiddleware(routing);
const adminPath = new RegExp(`^/(${routing.locales.join("|")})/admin(/|$)`);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const match = pathname.match(adminPath);

  // Quick gate for the admin area. Each admin page and action also checks the user itself.
  if (match) {
    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `/${match[1]}/login`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return intl(request);
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension (images, icons...).
  matcher: ["/((?!api|_next|_netlify|.*\\..*).*)"],
};
