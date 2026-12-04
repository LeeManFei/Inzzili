"use client";

import { Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { toast } from "sonner";
import { saveCategory } from "@/app/actions/categories";
import { CATEGORY_ICON_KEYS, CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { localeLabels } from "@/i18n/routing";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { cn } from "@/lib/utils";
import { Field } from "./field";
import { submitWith } from "@/lib/submit-with";

type Category = { id: string; nameEn: string; nameMs: string; nameZh: string; icon: string; sortOrder: number };

export function CategoryDialog({ category, nextOrder }: { category?: Category; nextOrder?: number }) {
  const t = useTranslations("admin");
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState(category?.icon ?? "sofa");
  const [state, action, pending] = useActionState<ActionResult, FormData>(async (prev, formData) => {
    const result = await saveCategory(prev, formData);
    if (result.ok) {
      toast.success(result.message);
      setOpen(false);
    } else {
      toast.error(result.message);
    }
    return result;
  }, initialResult);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? (
          <Button variant="ghost" size="icon-sm" aria-label={`${t("common.edit")}: ${category.nameEn}`} title={t("common.edit")}>
            <Pencil />
          </Button>
        ) : (
          <Button><Plus /> {t("categories.add")}</Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? t("categories.edit") : t("categories.add")}</DialogTitle>
        </DialogHeader>
        <form action={action} onSubmit={submitWith(action)} className="space-y-5">
          {category && <input type="hidden" name="id" value={category.id} />}
          <input type="hidden" name="icon" value={icon} />
          <Field id="cat-nameEn" label={`${t("categories.name")} (${localeLabels.en.full})`} error={state.fieldErrors?.nameEn}>
            {(aria) => <Input {...aria} name="nameEn" defaultValue={category?.nameEn} maxLength={80} required />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="cat-nameMs" label={`${t("categories.name")} (${localeLabels.ms.full})`}>
              {(aria) => <Input {...aria} name="nameMs" defaultValue={category?.nameMs} maxLength={80} lang="ms" />}
            </Field>
            <Field id="cat-nameZh" label={`${t("categories.name")} (${localeLabels.zh.full})`}>
              {(aria) => <Input {...aria} name="nameZh" defaultValue={category?.nameZh} maxLength={80} lang="zh" />}
            </Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t("categories.icon")}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {CATEGORY_ICON_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={icon === key}
                  onClick={() => setIcon(key)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-md border p-2 text-xs transition-colors",
                    icon === key ? "border-brass bg-brass-wash text-black" : "border-line text-stone hover:border-brass",
                  )}
                >
                  <CategoryIcon name={key} className="size-6" strokeWidth={1.5} />
                  {t(`icons.${key}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <Field id="cat-order" label={t("categories.order")} hint={t("categories.orderHint")} className="max-w-40">
            {(aria) => (
              <Input {...aria} name="sortOrder" type="number" min={0} max={9999} defaultValue={category?.sortOrder ?? nextOrder ?? 0} />
            )}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("categories.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
