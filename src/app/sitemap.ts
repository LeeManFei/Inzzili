import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import { siteUrl } from "@/lib/content";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Lists every public page in all three languages so search engines can find them.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const products = await db.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  const languages = (path: string) => Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`]));

  const pages = ["", "/products", "/about", "/contact"].map((path) => ({
    url: `${base}/en${path}`,
    alternates: { languages: languages(path) },
  }));
  const productPages = products.map((p) => ({
    url: `${base}/en/products/${p.slug}`,
    lastModified: p.updatedAt,
    alternates: { languages: languages(`/products/${p.slug}`) },
  }));
  return [...pages, ...productPages];
}
