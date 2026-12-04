import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CategoryIcon } from "@/components/category-icon";
import { BrandRule, SectionHeading } from "@/components/site/brand-rule";
import { PriceTag, ProductCard } from "@/components/site/product-card";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { imageUrl, tr } from "@/lib/content";
import { cardSelect } from "@/lib/queries";
import { getSettings, mapLink, openingHours } from "@/lib/settings";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, common, categories, products, heroProduct, settings] = await Promise.all([
    getTranslations("home"),
    getTranslations("common"),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
      include: { _count: { select: { products: { where: { published: true } } } } },
    }),
    db.product.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: cardSelect,
    }),
    db.product.findFirst({
      where: { published: true, images: { some: {} } },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
      select: cardSelect,
    }),
    getSettings(),
  ]);

  const heroImage = heroProduct?.images[0]?.imageId;

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pt-20 lg:pb-28">
        <div className="max-w-2xl">
          <BrandRule className="mb-8" />
          <h1 className="font-display text-[2.75rem] leading-[1.04] text-balance text-black sm:text-6xl lg:text-[4.5rem]">
            {t("heroTitle")}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone">{t("heroText")}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-12 items-center rounded-md bg-black px-6 font-semibold text-white transition-colors hover:bg-black/85"
            >
              {t("browse")}
            </Link>
            <WhatsAppButton number={settings.whatsapp} label={common("askWhatsapp")} variant="outline" size="lg" />
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[21rem] sm:max-w-[30rem]">
          <div className="relative aspect-square">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="48.5" fill="none" stroke="var(--color-brass)" strokeWidth="1.2" pathLength={1} className="ring-draw" />
            </svg>
            <div className={`absolute inset-[5%] overflow-hidden rounded-full ${heroImage ? "bg-brass-wash" : "bg-white"}`}>
              {heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(heroImage)} alt="" className="h-full w-full object-cover" fetchPriority="high" />
              ) : (
                <Image src="/logo.png" alt="" width={512} height={512} priority className="h-full w-full object-contain p-[12%] mix-blend-multiply" />
              )}
            </div>
          </div>
          {heroProduct && heroImage && (
            <figcaption className="mt-5 text-center">
              <Link href={`/products/${heroProduct.slug}`} className="font-medium text-black underline decoration-brass underline-offset-4">
                {tr(heroProduct, "name", locale)}
              </Link>
              <PriceTag priceSen={heroProduct.priceSen} salePriceSen={heroProduct.salePriceSen} className="mt-1 justify-center text-sm" />
            </figcaption>
          )}
        </figure>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section aria-labelledby="rooms" className="border-t border-line bg-brass-wash/60">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <SectionHeading id="rooms">{t("categoriesTitle")}</SectionHeading>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/products?category=${category.slug}`} className="group flex flex-col items-center text-center">
                    <span className="flex size-24 items-center justify-center rounded-full border-[1.5px] border-brass bg-white text-black transition-colors group-hover:bg-brass sm:size-28">
                      <CategoryIcon name={category.icon} className="size-10" strokeWidth={1.4} />
                    </span>
                    <span className="mt-4 font-medium text-black group-hover:underline group-hover:decoration-brass group-hover:underline-offset-4">
                      {tr(category, "name", locale)}
                    </span>
                    <span className="mt-1 text-sm text-stone">{t("productCount", { count: category._count.products })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Products */}
      {products.length > 0 && (
        <section aria-labelledby="popular" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="popular">{t("featuredTitle")}</SectionHeading>
            <Link href="/products" className="font-medium text-black underline decoration-brass decoration-2 underline-offset-[6px] hover:text-brass-deep">
              {common("viewAll")}
            </Link>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Showroom */}
      <section aria-labelledby="visit" className="bg-black text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-20">
          <div>
            <BrandRule />
            <h2 id="visit" className="mt-4 font-display text-3xl sm:text-[2.5rem]">{t("visitTitle")}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">{t("visitText")}</p>
          </div>
          <div className="space-y-6 lg:pt-12">
            <p className="text-xl leading-relaxed">{settings.address}</p>
            <p className="text-white/75">{openingHours(settings, locale)}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={mapLink(settings.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center rounded-md bg-brass px-6 font-semibold text-black transition-colors hover:bg-[#b8871a]"
              >
                {t("directions")}
              </a>
              <WhatsAppButton number={settings.whatsapp} label={common("whatsapp")} size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
