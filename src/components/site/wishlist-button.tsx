"use client";

import { Heart, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleWishlist } from "@/app/actions/customer";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-md border px-5 font-semibold transition-colors disabled:opacity-60";

/**
 * "Save" on a product page. Visitors who aren't logged in are sent to the
 * customer login page and come back to this product afterwards.
 */
export function WishlistButton({
  productId,
  slug,
  initialSaved,
  loggedIn,
}: {
  productId: string;
  slug: string;
  initialSaved: boolean;
  loggedIn: boolean;
}) {
  const t = useTranslations("account");
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link
        href={`/account/login?next=${encodeURIComponent(`/products/${slug}`)}`}
        className={cn(base, "border-black/80 text-black hover:bg-brass-wash")}
      >
        <Heart className="size-4" aria-hidden="true" />
        {t("save")}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      disabled={pending}
      onClick={() => {
        const previous = saved;
        setSaved(!previous);
        startTransition(async () => {
          const result = await toggleWishlist(productId);
          if (result.ok) {
            setSaved(result.saved);
            toast.success(result.message);
          } else {
            setSaved(previous);
            toast.error(result.message);
          }
        });
      }}
      className={cn(
        base,
        saved ? "border-brass bg-brass-wash text-brass-deep" : "border-black/80 text-black hover:bg-brass-wash",
      )}
    >
      <Heart className={cn("size-4", saved && "fill-current")} aria-hidden="true" />
      {saved ? t("saved") : t("save")}
    </button>
  );
}

/** Small remove button laid over a saved product on the account page. */
export function RemoveSavedButton({ productId, name }: { productId: string; name: string }) {
  const t = useTranslations("account");
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("removeSaved", { name })}
      title={t("removeSaved", { name })}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleWishlist(productId);
          if (result.ok) toast.success(result.message);
          else toast.error(result.message);
        })
      }
      className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-black shadow-sm transition-colors hover:bg-white hover:text-destructive disabled:opacity-60"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}
