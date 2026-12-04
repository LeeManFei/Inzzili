import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SectionHeading } from "@/components/site/brand-rule";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getSettings, mapEmbed, openingHours } from "@/lib/settings";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title"), description: t("intro") };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, settings, customer] = await Promise.all([
    getTranslations("contact"),
    getTranslations("common"),
    getSettings(),
    getCurrentCustomer(),
  ]);

  const socials = [
    { label: "Facebook", href: settings.facebook },
    { label: "Instagram", href: settings.instagram },
    { label: "TikTok", href: settings.tiktok },
  ].filter((s) => s.href);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:pt-16">
      <SectionHeading as="h1">{t("title")}</SectionHeading>
      <p className="mt-4 max-w-2xl text-lg text-stone">{t("intro")}</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="space-y-10">
          <dl className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-sm font-semibold text-brass-deep">{t("address")}</dt>
              <dd className="mt-1 text-lg text-black">{settings.address}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-brass-deep">{t("phone")}</dt>
              <dd className="mt-1 text-lg">
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="text-black underline decoration-line underline-offset-4 hover:decoration-brass">
                  {settings.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-brass-deep">{t("email")}</dt>
              <dd className="mt-1 text-lg break-all">
                <a href={`mailto:${settings.email}`} className="text-black underline decoration-line underline-offset-4 hover:decoration-brass">
                  {settings.email}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-semibold text-brass-deep">{t("hours")}</dt>
              <dd className="mt-1 text-lg text-black">{openingHours(settings, locale)}</dd>
            </div>
            {socials.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-sm font-semibold text-brass-deep">{t("follow")}</dt>
                <dd className="mt-1 flex flex-wrap gap-x-5 text-lg">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-black underline decoration-line underline-offset-4 hover:decoration-brass">
                      {s.label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
          <WhatsAppButton number={settings.whatsapp} label={common("whatsapp")} size="lg" variant="green" />
          <div className="aspect-[4/3] overflow-hidden rounded-md border border-line bg-brass-wash">
            <iframe
              title={t("mapTitle")}
              src={mapEmbed(settings.address)}
              className="h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <section aria-labelledby="form-title" className="h-fit rounded-md bg-brass-wash p-6 sm:p-8">
          <h2 id="form-title" className="mb-6 font-display text-2xl text-black sm:text-3xl">{t("formTitle")}</h2>
          <EnquiryForm defaults={customer ?? undefined} />
        </section>
      </div>
    </div>
  );
}
