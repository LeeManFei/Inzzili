"use client";

import { CircleUserRound, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";

const LINKS = [
  { href: "/", key: "home" },
  { href: "/products", key: "products" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("main")} className="hidden items-center gap-7 lg:flex">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(pathname, link.href) ? "page" : undefined}
          className={cn(
            "py-2 text-[0.95rem] transition-colors",
            isActive(pathname, link.href)
              ? "font-semibold text-black underline decoration-brass decoration-2 underline-offset-8"
              : "text-stone hover:text-black",
          )}
        >
          {t(link.key)}
        </Link>
      ))}
    </nav>
  );
}

export function MobileNav({ loggedIn }: { loggedIn: boolean }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-black lg:hidden"
          aria-label={t("openMenu")}
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[86vw] max-w-sm gap-0 p-0">
        <SheetTitle className="sr-only">{t("openMenu")}</SheetTitle>
        <nav className="flex flex-col px-6 pt-16">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              className={cn(
                "border-b border-line py-4 font-display text-2xl",
                isActive(pathname, link.href) ? "text-brass-deep" : "text-black",
              )}
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="px-6 pt-8">
          <Link
            href={loggedIn ? "/account" : "/account/login"}
            onClick={() => setOpen(false)}
            aria-current={pathname.startsWith("/account") ? "page" : undefined}
            className="inline-flex items-center gap-2 text-lg font-medium text-black"
          >
            <CircleUserRound className="size-5 text-brass-deep" aria-hidden="true" />
            {loggedIn ? t("account") : t("login")}
          </Link>
        </div>
        <div className="px-6 pt-8">
          <p className="mb-2 text-sm text-stone">{t("language")}</p>
          <LanguageSwitcher className="text-base" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
