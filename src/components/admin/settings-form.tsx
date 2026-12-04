"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveSettings } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { localeLabels } from "@/i18n/routing";
import { initialResult, type ActionResult } from "@/lib/action-result";
import type { SiteSettings } from "@/lib/settings";
import { Field } from "./field";
import { Panel } from "./page-header";
import { submitWith } from "@/lib/submit-with";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveSettings, initialResult);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) toast.success(state.message);
    else if (state.message) toast.error(state.message);
  }, [state]);

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-6">
      <Panel title={t("settings.contact")}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="whatsapp" label={t("settings.whatsapp")} hint={t("settings.whatsappHint")} error={errors.whatsapp}>
            {(aria) => <Input {...aria} name="whatsapp" inputMode="tel" defaultValue={settings.whatsapp} />}
          </Field>
          <Field id="phone" label={t("settings.phone")}>
            {(aria) => <Input {...aria} name="phone" inputMode="tel" defaultValue={settings.phone} />}
          </Field>
          <Field id="email" label={t("settings.email")} className="sm:col-span-2">
            {(aria) => <Input {...aria} name="email" type="email" defaultValue={settings.email} />}
          </Field>
          <Field id="address" label={t("settings.address")} hint={t("settings.addressHint")} error={errors.address} className="sm:col-span-2">
            {(aria) => <Textarea {...aria} name="address" rows={2} defaultValue={settings.address} />}
          </Field>
        </div>
      </Panel>

      <Panel title={t("settings.hours")}>
        <div className="grid gap-5">
          {(["en", "ms", "zh"] as const).map((l) => {
            const key = `hours${l === "en" ? "En" : l === "ms" ? "Ms" : "Zh"}` as const;
            return (
              <Field key={key} id={key} label={localeLabels[l].full}>
                {(aria) => <Input {...aria} name={key} defaultValue={settings[key]} lang={l} />}
              </Field>
            );
          })}
        </div>
      </Panel>

      <Panel title={t("settings.social")}>
        <div className="grid gap-5">
          {(["facebook", "instagram", "tiktok"] as const).map((key) => (
            <Field key={key} id={key} label={key === "tiktok" ? "TikTok" : key[0].toUpperCase() + key.slice(1)} error={errors[key]}>
              {(aria) => <Input {...aria} name={key} type="url" defaultValue={settings[key]} placeholder={`https://www.${key}.com/…`} />}
            </Field>
          ))}
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("settings.save")}</Button>
      </div>
    </form>
  );
}
