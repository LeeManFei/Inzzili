"use client";

import { CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { submitEnquiry, type EnquiryField, type EnquiryState } from "@/app/actions/enquiry";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitWith } from "@/lib/submit-with";

type Defaults = { name?: string; phone?: string; email?: string; message?: string };

/** `defaults` pre-fills the form, e.g. with the logged-in customer's details. */
export function EnquiryForm({ productId, defaults = {} }: { productId?: string; defaults?: Defaults }) {
  const t = useTranslations("enquiry");
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const error = (field: EnquiryField) => {
    const key = state.errors?.[field];
    return key ? (
      <p id={`${field}-error`} className="text-sm text-destructive">
        {t(key)}
      </p>
    ) : null;
  };
  const invalid = (field: EnquiryField) =>
    state.errors?.[field] ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {};

  return (
    <form ref={formRef} action={action} onSubmit={submitWith(action)} className="space-y-5" noValidate>
      {productId && <input type="hidden" name="productId" value={productId} />}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="enq-name">{t("name")}</Label>
          <Input id="enq-name" name="name" autoComplete="name" required maxLength={100} defaultValue={defaults.name} className="h-11 bg-white" {...invalid("name")} />
          {error("name")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="enq-phone">{t("phone")}</Label>
          <Input id="enq-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="012-345 6789" defaultValue={defaults.phone} className="h-11 bg-white" {...invalid("phone")} />
          {error("phone")}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="enq-email">{t("email")}</Label>
        <Input id="enq-email" name="email" type="email" autoComplete="email" defaultValue={defaults.email} className="h-11 bg-white" {...invalid("email")} />
        {error("email")}
      </div>
      <div className="space-y-2">
        <Label htmlFor="enq-message">{t("message")}</Label>
        <Textarea
          id="enq-message"
          name="message"
          rows={4}
          required
          maxLength={3000}
          defaultValue={defaults.message}
          placeholder={t("messagePlaceholder")}
          className="bg-white text-base"
          {...invalid("message")}
        />
        {error("message")}
      </div>

      <div aria-live="polite">
        {state.status === "success" && (
          <p className="flex items-start gap-2 rounded-md bg-white p-3 text-black">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden="true" />
            {t("sent")}
          </p>
        )}
        {state.status === "error" && <p className="text-sm text-destructive">{t("error")}</p>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center rounded-md bg-black px-6 font-semibold text-white transition-colors hover:bg-black/85 disabled:opacity-60"
      >
        {pending ? t("sending") : t("send")}
      </button>
    </form>
  );
}
