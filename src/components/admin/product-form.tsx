"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { saveProduct } from "@/app/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { localeLabels, locales } from "@/i18n/routing";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { Field, selectClass } from "./field";
import { ImageUploader } from "./image-uploader";
import { Panel } from "./page-header";
import { submitWith } from "@/lib/submit-with";

export type ProductFormValues = {
  id?: string;
  nameEn: string;
  nameMs: string;
  nameZh: string;
  descriptionEn: string;
  descriptionMs: string;
  descriptionZh: string;
  categoryId: string;
  sku: string;
  slug: string;
  price: string;
  salePrice: string;
  material: string;
  dimensions: string;
  colors: string;
  stockStatus: string;
  published: boolean;
  featured: boolean;
  imageIds: string[];
};

const STOCK = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "PRE_ORDER"] as const;
const suffix = { en: "En", ms: "Ms", zh: "Zh" } as const;

export function ProductForm({ values, categories }: { values: ProductFormValues; categories: { id: string; name: string }[] }) {
  const t = useTranslations("admin.productForm");
  const stock = useTranslations("stock");
  const common = useTranslations("admin.common");
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveProduct, initialResult);
  const errors = state.fieldErrors ?? {};
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      router.push("/admin/products");
      router.refresh();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-6" noValidate>
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <Panel title={t("basics")} description={t("translationHint")}>
        <Tabs defaultValue="en">
          <TabsList>
            {locales.map((l) => (
              <TabsTrigger key={l} value={l}>
                {localeLabels[l].full}
                {l === "en" && errors.nameEn && <span className="ml-1 text-destructive">*</span>}
              </TabsTrigger>
            ))}
          </TabsList>
          {locales.map((l) => (
            // forceMount keeps every language's fields in the form when another tab is open.
            <TabsContent key={l} value={l} forceMount className="mt-4 space-y-5 data-[state=inactive]:hidden">
              <Field id={`name${suffix[l]}`} label={t("name")} error={l === "en" ? errors.nameEn : undefined}>
                {(aria) => (
                  <Input {...aria} name={`name${suffix[l]}`} defaultValue={values[`name${suffix[l]}`]} maxLength={160} lang={l} />
                )}
              </Field>
              <Field id={`description${suffix[l]}`} label={t("description")}>
                {(aria) => (
                  <Textarea
                    {...aria}
                    name={`description${suffix[l]}`}
                    defaultValue={values[`description${suffix[l]}`]}
                    rows={6}
                    maxLength={5000}
                    lang={l}
                  />
                )}
              </Field>
            </TabsContent>
          ))}
        </Tabs>
      </Panel>

      <Panel title={t("photos")}>
        <ImageUploader name="imageIds" initial={values.imageIds} onBusyChange={setUploading} />
      </Panel>

      <Panel title={t("details")}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="categoryId" label={t("category")} error={errors.categoryId} hint={categories.length === 0 ? t("noCategories") : undefined}>
            {(aria) => (
              <select {...aria} name="categoryId" defaultValue={values.categoryId} className={selectClass}>
                <option value="">{t("chooseCategory")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}
          </Field>
          <Field id="stockStatus" label={t("stock")}>
            {(aria) => (
              <select {...aria} name="stockStatus" defaultValue={values.stockStatus} className={selectClass}>
                {STOCK.map((s) => (
                  <option key={s} value={s}>{stock(s)}</option>
                ))}
              </select>
            )}
          </Field>
          <Field id="price" label={t("price")} hint={t("priceHint")} error={errors.price}>
            {(aria) => <Input {...aria} name="price" inputMode="decimal" defaultValue={values.price} placeholder="1299" />}
          </Field>
          <Field id="salePrice" label={t("salePrice")} error={errors.salePrice}>
            {(aria) => <Input {...aria} name="salePrice" inputMode="decimal" defaultValue={values.salePrice} />}
          </Field>
          <Field id="material" label={t("material")}>
            {(aria) => <Input {...aria} name="material" defaultValue={values.material} placeholder={t("materialPlaceholder")} maxLength={200} />}
          </Field>
          <Field id="dimensions" label={t("dimensions")}>
            {(aria) => <Input {...aria} name="dimensions" defaultValue={values.dimensions} placeholder={t("dimensionsPlaceholder")} maxLength={200} />}
          </Field>
          <Field id="colors" label={t("colors")}>
            {(aria) => <Input {...aria} name="colors" defaultValue={values.colors} placeholder={t("colorsPlaceholder")} maxLength={300} />}
          </Field>
          <Field id="sku" label={t("sku")} error={errors.sku}>
            {(aria) => <Input {...aria} name="sku" defaultValue={values.sku} maxLength={60} />}
          </Field>
          <Field id="slug" label={t("slug")} hint={t("slugHint")} error={errors.slug} className="sm:col-span-2">
            {(aria) => <Input {...aria} name="slug" defaultValue={values.slug} maxLength={100} placeholder="lorenzo-3-seater-sofa" />}
          </Field>
        </div>
      </Panel>

      <Panel title={t("visibility")}>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Switch id="published" name="published" defaultChecked={values.published} />
            <Label htmlFor="published">{t("published")}</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch id="featured" name="featured" defaultChecked={values.featured} />
            <Label htmlFor="featured">{t("featured")}</Label>
          </div>
        </div>
      </Panel>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-line bg-[#f7f5f0]/95 px-4 py-4 backdrop-blur sm:mx-0 sm:px-0">
        <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
          {t("back")}
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending ? common("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
