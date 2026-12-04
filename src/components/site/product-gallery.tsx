"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { imageUrl } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ProductPlaceholder } from "./product-card";

type GalleryImage = { imageId: string; width: number; height: number };

export function ProductGallery({ images, name, icon }: { images: GalleryImage[]; name: string; icon: string }) {
  const t = useTranslations("product");
  const [index, setIndex] = useState(0);
  const current = images[index];

  if (!current) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-md">
        <ProductPlaceholder icon={icon} label={t("noImage")} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] overflow-hidden rounded-md bg-brass-wash">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={current.imageId}
          src={imageUrl(current.imageId)}
          width={current.width}
          height={current.height}
          alt={t("photo", { index: index + 1, name })}
          className="h-full w-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((image, i) => (
            <li key={image.imageId}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t("showPhoto", { index: i + 1 })}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "block aspect-square w-full overflow-hidden rounded border-2 bg-brass-wash",
                  i === index ? "border-brass" : "border-transparent hover:border-line",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(image.imageId, "thumb")} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
