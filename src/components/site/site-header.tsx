import { getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/settings";
import { LanguageSwitcher } from "./language-switcher";
import { LogoLockup } from "./logo-lockup";
import { DesktopNav, MobileNav } from "./site-nav";
import { WhatsAppButton } from "./whatsapp-button";

export async function SiteHeader() {
  const [t, settings] = await Promise.all([getTranslations("common"), getSettings()]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-8">
        <LogoLockup />
        <DesktopNav />
        <div className="flex items-center gap-4">
          <LanguageSwitcher className="hidden lg:flex" />
          <WhatsAppButton number={settings.whatsapp} label={t("whatsapp")} className="hidden sm:inline-flex" />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
