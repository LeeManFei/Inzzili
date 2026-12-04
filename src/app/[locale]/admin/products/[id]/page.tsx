import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProductEditor } from "../product-editor";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.productForm" });
  return { title: t("editTitle") };
}

export default async function EditProductPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireUser();
  const exists = await db.product.findUnique({ where: { id }, select: { id: true } });
  if (!exists) notFound();
  return <ProductEditor locale={locale} productId={id} />;
}
