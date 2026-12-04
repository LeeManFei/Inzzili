"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { changeOwnPassword } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { Field } from "./field";
import { submitWith } from "@/lib/submit-with";

export function PasswordForm() {
  const t = useTranslations("admin");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionResult, FormData>(changeOwnPassword, initialResult);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Field id="current" label={t("account.current")} error={errors.current}>
        {(aria) => <Input {...aria} name="current" type="password" autoComplete="current-password" required />}
      </Field>
      <Field id="new" label={t("account.new")} hint={t("users.passwordHint")} error={errors.new}>
        {(aria) => <Input {...aria} name="new" type="password" autoComplete="new-password" minLength={8} required />}
      </Field>
      <Field id="confirm" label={t("account.confirm")} error={errors.confirm}>
        {(aria) => <Input {...aria} name="confirm" type="password" autoComplete="new-password" minLength={8} required />}
      </Field>
      <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("account.save")}</Button>
    </form>
  );
}
