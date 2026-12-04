import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { logoutCustomer } from "@/app/actions/customer";
import { CustomerPasswordForm, CustomerProfileForm } from "@/components/site/account-forms";
import { BrandRule, SectionHeading } from "@/components/site/brand-rule";
import { ProductCard } from "@/components/site/product-card";
import { RemoveSavedButton } from "@/components/site/wishlist-button";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/content";
import { requireCustomer } from "@/lib/customer-auth";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return { title: t("myAccount"), robots: { index: false } };
}

const STATUS_STYLE = {
  NEW: "bg-brass-wash text-brass-deep",
  CONTACTED: "bg-black text-white",
  CLOSED: "bg-line text-stone",
} as const;

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const me = await requireCustomer("/account");

  const [t, format, saved, enquiries] = await Promise.all([
    getTranslations("account"),
    getFormatter(),
    db.wishlistItem.findMany({
      where: { customerId: me.id, product: { published: true } },
      orderBy: { createdAt: "desc" },
      select: { product: { select: cardSelect } },
    }),
    db.enquiry.findMany({
      where: { customerId: me.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        message: true,
        status: true,
        createdAt: true,
        product: { select: { slug: true, nameEn: true, nameMs: true, nameZh: true } },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionHeading as="h1">{t("greeting", { name: me.name })}</SectionHeading>
          <p className="mt-4 text-lg text-stone">{t("accountIntro")}</p>
        </div>
        <form action={logoutCustomer}>
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line px-4 text-sm font-medium text-black hover:border-black"
          >
            <LogOut className="size-4" aria-hidden="true" /> {t("logout")}
          </button>
        </form>
      </div>

      <section aria-labelledby="saved" className="mt-16">
        <h2 id="saved" className="font-display text-2xl text-black sm:text-3xl">{t("wishlistTitle")}</h2>
        {saved.length === 0 ? (
          <div className="mt-6 rounded-md border border-dashed border-line px-6 py-10 text-stone">
            <p>{t("wishlistEmpty")}</p>
            <Link href="/products" className="mt-4 inline-block font-semibold text-black underline decoration-brass underline-offset-4">
              {t("browse")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map(({ product }) => (
              <div key={product.id} className="relative">
                <ProductCard product={product} />
                <RemoveSavedButton productId={product.id} name={tr(product, "name", locale)} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="my-enquiries" className="mt-20">
        <h2 id="my-enquiries" className="font-display text-2xl text-black sm:text-3xl">{t("enquiriesTitle")}</h2>
        {enquiries.length === 0 ? (
          <p className="mt-6 rounded-md border border-dashed border-line px-6 py-10 text-stone">{t("enquiriesEmpty")}</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {enquiries.map((e) => (
              <li key={e.id} className="grid gap-2 py-5 sm:grid-cols-[10rem_1fr_auto] sm:gap-6">
                <time dateTime={e.createdAt.toISOString()} className="text-sm text-stone">
                  {format.dateTime(e.createdAt, { dateStyle: "medium" })}
                </time>
                <div className="min-w-0">
                  <p className="font-medium text-black">
                    {e.product ? (
                      <Link href={`/products/${e.product.slug}`} className="underline decoration-brass underline-offset-4">
                        {tr(e.product, "name", locale)}
                      </Link>
                    ) : (
                      t("general")
                    )}
                  </p>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-stone">{e.message}</p>
                </div>
                <span className={cn("h-fit w-fit rounded-full px-3 py-1 text-sm font-medium", STATUS_STYLE[e.status])}>
                  {t(`status.${e.status}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-20 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="profile" className="max-w-md">
          <BrandRule />
          <h2 id="profile" className="mt-4 mb-6 font-display text-2xl text-black">{t("profileTitle")}</h2>
          <CustomerProfileForm name={me.name} email={me.email} phone={me.phone} />
        </section>
        <section aria-labelledby="password" className="max-w-md">
          <BrandRule />
          <h2 id="password" className="mt-4 mb-6 font-display text-2xl text-black">{t("passwordTitle")}</h2>
          <CustomerPasswordForm />
        </section>
      </div>
    </div>
  );
}
