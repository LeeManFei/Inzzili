import type { Prisma } from "@/generated/prisma/client";

// Fields needed to show a product card. Image bytes are never selected here.
export const cardSelect = {
  id: true,
  slug: true,
  nameEn: true,
  nameMs: true,
  nameZh: true,
  priceSen: true,
  salePriceSen: true,
  stockStatus: true,
  category: { select: { slug: true, icon: true, nameEn: true, nameMs: true, nameZh: true } },
  images: { select: { imageId: true }, orderBy: { sortOrder: "asc" }, take: 1 },
} satisfies Prisma.ProductSelect;

export type CardProduct = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;
