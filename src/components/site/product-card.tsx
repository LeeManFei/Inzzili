import { useLocale, useTranslations } from "next-intl";
import { CategoryIcon } from "@/components/category-icon";
import { Link } from "@/i18n/navigation";
import { formatPrice, imageUrl, tr } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { CardProduct } from "@/lib/queries";

export function ProductPlaceholder({ icon, className, label }: { icon: string; className?: string; label?: string }) {
  return (
    <div className={cn("flex h-full w-full flex-col items-center justify-center gap-3 bg-brass-wash text-brass-deep/70", className)}>
      <CategoryIcon name={icon} className="size-12" strokeWidth={1.25} />
      {label && <span className="text-xs">{label}</span>}
    </div>
  );
}

export function PriceTag({ priceSen, salePriceSen, className }: { priceSen: number | null; salePriceSen: number | null; className?: string }) {
  const t = useTranslations();
  if (priceSen == null) {
    return <p className={cn("text-stone", className)}>{t("common.priceOnRequest")}</p>;
  }
  if (salePriceSen != null && salePriceSen < priceSen) {
    return (
      <p className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
        <span className="font-semibold text-black">{formatPrice(salePriceSen)}</span>
        <span className="text-sm text-stone line-through" aria-hidden="true">{formatPrice(priceSen)}</span>
        <span className="sr-only">{t("product.was", { price: formatPrice(priceSen) })}</span>
      </p>
    );
  }
  return <p className={cn("font-semibold text-black", className)}>{formatPrice(priceSen)}</p>;
}

export function ProductCard({ product }: { product: CardProduct }) {
  const t = useTranslations();
  const locale = useLocale();
  const name = tr(product, "name", locale);
  const cover = product.images[0]?.imageId;
  const onSale = product.priceSen != null && product.salePriceSen != null && product.salePriceSen < product.priceSen;

  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-brass-wash">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl(cover, "thumb")}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <ProductPlaceholder icon={product.category.icon} label={t("product.noImage")} />
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          {onSale && <span className="rounded bg-brass px-2 py-0.5 text-xs font-semibold text-black">{t("product.sale")}</span>}
          {product.stockStatus !== "IN_STOCK" && (
            <span className="rounded bg-white px-2 py-0.5 text-xs font-medium text-black">{t(`stock.${product.stockStatus}`)}</span>
          )}
        </div>
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-sm text-stone">{tr(product.category, "name", locale)}</p>
        <h3 className="text-lg leading-snug font-medium text-black">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-brass group-hover:underline-offset-4">
            {name}
          </Link>
        </h3>
        <PriceTag priceSen={product.priceSen} salePriceSen={product.salePriceSen} />
      </div>
    </article>
  );
}
