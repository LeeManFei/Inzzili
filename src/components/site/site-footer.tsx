import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/content";
import { getSettings, openingHours } from "@/lib/settings";
import { BrandRule } from "./brand-rule";
import { LanguageSwitcher } from "./language-switcher";
import { LogoLockup } from "./logo-lockup";

export async function SiteFooter() {
  const [t, nav, contact, settings, locale] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    getTranslations("contact"),
    getSettings(),
    getLocale(),
  ]);

  const socials = [
    { label: "Facebook", href: settings.facebook },
    { label: "Instagram", href: settings.instagram },
    { label: "TikTok", href: settings.tiktok },
  ].filter((s) => s.href);

  return (
    <footer className="bg-black text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.3fr_1fr_1.4fr]">
        <div className="space-y-6">
          <LogoLockup inverted />
          <BrandRule />
          <LanguageSwitcher inverted align="start" className="-ml-2" />
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold text-brass">{t("explore")}</h2>
          <ul className="space-y-3 text-white/80">
            <li><Link href="/products" className="hover:text-white">{nav("products")}</Link></li>
            <li><Link href="/about" className="hover:text-white">{nav("about")}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{nav("contact")}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold text-brass">{t("reach")}</h2>
          <dl className="space-y-4 text-white/80">
            <div>
              <dt className="sr-only">{contact("address")}</dt>
              <dd className="max-w-xs">{settings.address}</dd>
            </div>
            <div>
              <dt className="sr-only">{contact("hours")}</dt>
              <dd>{openingHours(settings, locale)}</dd>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <dt className="sr-only">{contact("phone")}</dt>
              <dd><a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{settings.phone}</a></dd>
              <dd><a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp</a></dd>
              <dd><a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a></dd>
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <dt className="sr-only">{contact("follow")}</dt>
                {socials.map((s) => (
                  <dd key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">{s.label}</a>
                  </dd>
                ))}
              </div>
            )}
          </dl>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-white/60 sm:px-8">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <Link href="/login" className="hover:text-white">{t("staffLogin")}</Link>
        </div>
      </div>
    </footer>
  );
}
