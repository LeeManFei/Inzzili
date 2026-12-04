"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { toast } from "sonner";
import {
  changeCustomerPassword,
  loginCustomer,
  registerCustomer,
  updateCustomerProfile,
} from "@/app/actions/customer";
import { Field } from "@/components/admin/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { submitWith } from "@/lib/submit-with";

const inputClass = "h-11 bg-white";

/** Shows the result as a toast. `onSuccess` runs after a successful save. */
function withToast(run: (prev: ActionResult, formData: FormData) => Promise<ActionResult>, onSuccess?: (form: FormData) => void) {
  return async (prev: ActionResult, formData: FormData) => {
    const result = await run(prev, formData);
    if (result.ok) {
      toast.success(result.message);
      onSuccess?.(formData);
    } else if (result.message) {
      toast.error(result.message);
    }
    return result;
  };
}

function FormError({ state }: { state: ActionResult }) {
  return (
    <div aria-live="polite">
      {!state.ok && state.message && <p className="text-sm text-destructive">{state.message}</p>}
    </div>
  );
}

export function CustomerLoginForm({ next }: { next: string }) {
  const t = useTranslations("account");
  const [state, action, pending] = useActionState<ActionResult, FormData>(loginCustomer, initialResult);

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field id="login-email" label={t("email")}>
        {(aria) => <Input {...aria} name="email" type="email" autoComplete="email" required className={inputClass} />}
      </Field>
      <Field id="login-password" label={t("password")}>
        {(aria) => <Input {...aria} name="password" type="password" autoComplete="current-password" required className={inputClass} />}
      </Field>
      <FormError state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? t("loggingIn") : t("loginSubmit")}
      </Button>
    </form>
  );
}

export function CustomerRegisterForm({ next }: { next: string }) {
  const t = useTranslations("account");
  const [state, action, pending] = useActionState<ActionResult, FormData>(registerCustomer, initialResult);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {/* Hidden from people; bots that fill it in are ignored. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field id="reg-name" label={t("name")} error={errors.name}>
        {(aria) => <Input {...aria} name="name" autoComplete="name" maxLength={100} required className={inputClass} />}
      </Field>
      <Field id="reg-email" label={t("email")} error={errors.email}>
        {(aria) => <Input {...aria} name="email" type="email" autoComplete="email" required className={inputClass} />}
      </Field>
      <Field id="reg-phone" label={t("phone")} error={errors.phone}>
        {(aria) => (
          <Input {...aria} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="012-345 6789" required className={inputClass} />
        )}
      </Field>
      <Field id="reg-password" label={t("password")} hint={t("passwordHint")} error={errors.password}>
        {(aria) => <Input {...aria} name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />}
      </Field>
      <Field id="reg-confirm" label={t("confirmPassword")} error={errors.confirm}>
        {(aria) => <Input {...aria} name="confirm" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />}
      </Field>
      <FormError state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? t("registering") : t("registerSubmit")}
      </Button>
    </form>
  );
}

export function CustomerProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const t = useTranslations("account");
  const [state, action, pending] = useActionState<ActionResult, FormData>(withToast(updateCustomerProfile), initialResult);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Field id="me-email" label={t("email")}>
        {(aria) => <Input {...aria} value={email} readOnly disabled className={inputClass} />}
      </Field>
      <Field id="me-name" label={t("name")} error={errors.name}>
        {(aria) => <Input {...aria} name="name" autoComplete="name" defaultValue={name} maxLength={100} required className={inputClass} />}
      </Field>
      <Field id="me-phone" label={t("phone")} error={errors.phone}>
        {(aria) => <Input {...aria} name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone} required className={inputClass} />}
      </Field>
      <Button type="submit" disabled={pending} className="h-11">
        {pending ? t("saving") : t("saveProfile")}
      </Button>
    </form>
  );
}

export function CustomerPasswordForm() {
  const t = useTranslations("account");
  const [state, action, pending] = useActionState<ActionResult, FormData>(
    withToast(changeCustomerPassword, () => {
      for (const id of ["pw-current", "pw-new", "pw-confirm"]) {
        const input = document.getElementById(id) as HTMLInputElement | null;
        if (input) input.value = "";
      }
    }),
    initialResult,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Field id="pw-current" label={t("currentPassword")} error={errors.current}>
        {(aria) => <Input {...aria} name="current" type="password" autoComplete="current-password" required className={inputClass} />}
      </Field>
      <Field id="pw-new" label={t("newPassword")} hint={t("passwordHint")} error={errors.new}>
        {(aria) => <Input {...aria} name="new" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />}
      </Field>
      <Field id="pw-confirm" label={t("confirmPassword")} error={errors.confirm}>
        {(aria) => <Input {...aria} name="confirm" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />}
      </Field>
      <Button type="submit" variant="outline" disabled={pending} className="h-11 border-black/80">
        {pending ? t("saving") : t("changePassword")}
      </Button>
    </form>
  );
}
