import { Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cache } from "react";
import { BrandRule, SectionHeading } from "@/components/site/brand-rule";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { PriceTag, ProductCard } from "@/components/site/product-card";
import { ProductGallery } from "@/components/site/product-gallery";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { WishlistButton } from "@/components/site/wishlist-button";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { imageUrl, siteUrl, tr } from "@/lib/content";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ locale: string; slug: string }> };

const getProduct = cache(async (slug: string) =>
  db.product.findFirst({
    where: { slug, published: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" }, select: { imageId: true, image: { select: { width: true, height: true } } } },
    },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(decodeURIComponent(slug));
  if (!product) return {};
  const description = tr(product, "description", locale).slice(0, 160);
  const cover = product.images[0]?.imageId;
  return {
    title: tr(product, "name", locale),
    description: description || undefined,
    openGraph: { images: cover ? [imageUrl(cover)] : ["/logo.png"] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [product, customer] = await Promise.all([getProduct(decodeURIComponent(slug)), getCurrentCustomer()]);
  if (!product) notFound();

  const [t, common, nav, stock, settings, related, savedItem] = await Promise.all([
    getTranslations("product"),
    getTranslations("common"),
    getTranslations("nav"),
    getTranslations("stock"),
    getSettings(),
    db.product.findMany({
      where: { published: true, categoryId: product.categoryId, id: { not: product.id } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
      select: cardSelect,
    }),
    customer
      ? db.wishlistItem.findUnique({
          where: { customerId_productId: { customerId: customer.id, productId: product.id } },
          select: { id: true },
        })
      : null,
  ]);

  const name = tr(product, "name", locale);
  const description = tr(product, "description", locale);
  const categoryName = tr(product.category, "name", locale);
  const pageUrl = `${siteUrl()}${getPathname({ href: `/products/${product.slug}`, locale: locale as Locale })}`;

  const details = [
    { label: t("material"), value: product.material },
    { label: t("dimensions"), value: product.dimensions },
    { label: t("colors"), value: product.colors.split(",").map((c) => c.trim()).filter(Boolean).join(", ") },
    { label: t("availability"), value: stock(product.stockStatus) },
    { label: t("sku"), value: product.sku ?? "" },
  ].filter((d) => d.value);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-24 sm:px-8 lg:pt-12">
      <nav aria-label={nav("products")} className="mb-8 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/products" className="hover:text-black">{nav("products")}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/products?category=${product.category.slug}`} className="hover:text-black">{categoryName}</Link></li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <ProductGallery
          name={name}
          icon={product.category.icon}
          images={product.images.map((img) => ({ imageId: img.imageId, width: img.image.width, height: img.image.height }))}
        />

        <div>
          <BrandRule />
          <h1 className="mt-4 font-display text-[2.25rem] leading-[1.1] text-balance text-black sm:text-5xl">{name}</h1>
          <PriceTag priceSen={product.priceSen} salePriceSen={product.salePriceSen} className="mt-5 text-2xl" />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton
              number={settings.whatsapp}
              label={common("askWhatsapp")}
              text={t("whatsappMessage", { name, url: pageUrl })}
              size="lg"
              className="flex-1"
            />
            <a
              href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-black/80 px-6 font-semibold text-black transition-colors hover:bg-brass-wash"
            >
              <Phone className="size-4" aria-hidden="true" />
              {common("call")}
            </a>
            <WishlistButton productId={product.id} slug={product.slug} initialSaved={!!savedItem} loggedIn={!!customer} />
          </div>

          {details.length > 0 && (
            <section aria-labelledby="details" className="mt-10">
              <h2 id="details" className="text-sm font-semibold text-brass-deep">{t("details")}</h2>
              <dl className="mt-3 divide-y divide-line border-y border-line">
                {details.map((d) => (
                  <div key={d.label} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                    <dt className="text-stone">{d.label}</dt>
                    <dd className="text-black">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      <div className={description ? "mt-20 grid gap-12 lg:grid-cols-2 lg:gap-16" : "mt-20 max-w-3xl"}>
        {description && (
          <section aria-labelledby="about-item">
            <SectionHeading id="about-item">{t("description")}</SectionHeading>
            <div className="mt-6 max-w-prose text-lg leading-relaxed whitespace-pre-line text-stone">{description}</div>
          </section>
        )}
        <section aria-labelledby="enquire" className="rounded-md bg-brass-wash p-6 sm:p-8">
          <h2 id="enquire" className="font-display text-2xl text-black sm:text-3xl">{t("enquireTitle")}</h2>
          <p className="mt-2 mb-6 text-stone">{t("enquireText")}</p>
          <EnquiryForm productId={product.id} defaults={customer ?? undefined} />
        </section>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-24">
          <SectionHeading id="related">{t("related", { category: categoryName })}</SectionHeading>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
