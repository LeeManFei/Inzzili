import { CircleUserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getSettings } from "@/lib/settings";
import { LanguageSwitcher } from "./language-switcher";
import { LogoLockup } from "./logo-lockup";
import { DesktopNav, MobileNav } from "./site-nav";
import { WhatsAppButton } from "./whatsapp-button";

export async function SiteHeader() {
  const [t, nav, settings, customer] = await Promise.all([
    getTranslations("common"),
    getTranslations("nav"),
    getSettings(),
    getCurrentCustomer(),
  ]);
  const accountLabel = customer ? nav("account") : nav("login");

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-8">
        <LogoLockup />
        <DesktopNav />
        <div className="flex items-center gap-4">
          <LanguageSwitcher className="hidden lg:flex" />
          <Link
            href={customer ? "/account" : "/account/login"}
            title={accountLabel}
            className="hidden h-11 items-center gap-2 rounded-md px-1 text-[0.95rem] text-stone transition-colors hover:text-black sm:inline-flex"
          >
            <CircleUserRound className="size-6 lg:size-5" aria-hidden="true" />
            <span className="max-lg:sr-only">{accountLabel}</span>
          </Link>
          <WhatsAppButton number={settings.whatsapp} label={t("whatsapp")} className="hidden sm:inline-flex" />
          <MobileNav loggedIn={!!customer} />
        </div>
      </div>
    </header>
  );
}
