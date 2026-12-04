import { getTranslations } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { FloatingWhatsApp } from "@/components/site/whatsapp-button";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [t, nav, settings] = await Promise.all([getTranslations("common"), getTranslations("nav"), getSettings()]);
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded bg-black px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {nav("skip")}
      </a>
      <SiteHeader />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter />
      <FloatingWhatsApp number={settings.whatsapp} label={t("whatsapp")} />
    </>
  );
}
