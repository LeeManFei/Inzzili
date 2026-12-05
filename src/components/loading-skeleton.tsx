import { getTranslations } from "next-intl/server";
import { BrandRule } from "@/components/site/brand-rule";
import { cn } from "@/lib/utils";

// Placeholders shown the moment someone clicks a link, while the next page loads.

const block = "rounded bg-brass-wash motion-safe:animate-pulse";

async function LoadingLabel() {
  const t = await getTranslations("common");
  return <span className="sr-only">{t("loading")}</span>;
}

export function SiteLoading() {
  return (
    <div role="status" aria-live="polite" className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:pt-16">
      <LoadingLabel />
      <BrandRule />
      <div className={cn(block, "mt-4 h-11 w-3/4 max-w-md")} />
      <div className={cn(block, "mt-5 h-5 w-full max-w-xl opacity-70")} />
      <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <div className={cn(block, "aspect-[4/3] rounded-md")} />
            <div className={cn(block, "mt-4 h-4 w-1/3 opacity-70")} />
            <div className={cn(block, "mt-2 h-5 w-2/3")} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminLoading() {
  return (
    <div role="status" aria-live="polite">
      <LoadingLabel />
      <div className={cn(block, "h-9 w-56 bg-black/5")} />
      <div className={cn(block, "mt-3 h-5 w-full max-w-md bg-black/5")} />
      <div className="mt-8 space-y-px overflow-hidden rounded-lg border border-line bg-white">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className={cn(block, "size-10 shrink-0 rounded-md bg-black/5")} />
            <div className="flex-1 space-y-2">
              <div className={cn(block, "h-4 w-1/3 bg-black/5")} />
              <div className={cn(block, "h-3.5 w-1/5 bg-black/5")} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
