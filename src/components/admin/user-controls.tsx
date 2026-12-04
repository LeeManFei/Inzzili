"use client";

import { KeyRound, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState, useTransition } from "react";
import { toast } from "sonner";
import { resetCustomerPassword, setCustomerActive } from "@/app/actions/customers";
import { createUser, resetUserPassword, setUserActive, setUserRole } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { Field, selectClass } from "./field";
import { submitWith } from "@/lib/submit-with";

/** Runs a form action, shows the result as a toast and calls onSuccess when it worked. */
function withToast(
  run: (prev: ActionResult, formData: FormData) => Promise<ActionResult>,
  onSuccess: () => void,
) {
  return async (prev: ActionResult, formData: FormData) => {
    const result = await run(prev, formData);
    if (result.ok) {
      toast.success(result.message);
      onSuccess();
    } else {
      toast.error(result.message);
    }
    return result;
  };
}

export function AddUserDialog() {
  const t = useTranslations("admin");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionResult, FormData>(
    withToast(createUser, () => setOpen(false)),
    initialResult,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus /> {t("users.add")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("users.add")}</DialogTitle>
        </DialogHeader>
        <form action={action} onSubmit={submitWith(action)} className="space-y-5">
          <Field id="u-name" label={t("users.name")} error={errors.name}>
            {(aria) => <Input {...aria} name="name" autoComplete="off" maxLength={100} required />}
          </Field>
          <Field id="u-email" label={t("users.email")} error={errors.email}>
            {(aria) => <Input {...aria} name="email" type="email" autoComplete="off" required />}
          </Field>
          <Field id="u-password" label={t("users.password")} hint={t("users.passwordHint")} error={errors.password}>
            {(aria) => <Input {...aria} name="password" type="password" autoComplete="new-password" minLength={8} required />}
          </Field>
          <Field id="u-role" label={t("users.role")} hint={t("users.roleHint")}>
            {(aria) => (
              <select {...aria} name="role" defaultValue="STAFF" className={selectClass}>
                <option value="STAFF">{t("roles.STAFF")}</option>
                <option value="ADMIN">{t("roles.ADMIN")}</option>
              </select>
            )}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("users.create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Staff users and website customers share these controls; `kind` picks which accounts they change. */
type AccountKind = "user" | "customer";

export function ResetPasswordDialog({ id, name, kind = "user" }: { id: string; name: string; kind?: AccountKind }) {
  const t = useTranslations("admin");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionResult, FormData>(
    withToast(kind === "customer" ? resetCustomerPassword : resetUserPassword, () => setOpen(false)),
    initialResult,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`${t("users.resetPassword")}: ${name}`} title={t("users.resetPassword")}>
          <KeyRound />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("users.resetTitle", { name })}</DialogTitle>
        </DialogHeader>
        <form action={action} onSubmit={submitWith(action)} className="space-y-5">
          <input type="hidden" name="id" value={id} />
          <Field id={`pw-${id}`} label={t("users.newPassword")} hint={t("users.passwordHint")} error={state.fieldErrors?.password}>
            {(aria) => <Input {...aria} name="password" type="password" autoComplete="new-password" minLength={8} required />}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("users.resetPassword")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UserRoleSelect({ id, role, label }: { id: string; role: "ADMIN" | "STAFF"; label: string }) {
  const t = useTranslations("admin.roles");
  const [value, setValue] = useState(role);
  const [pending, startTransition] = useTransition();
  return (
    <select
      aria-label={label}
      value={value}
      disabled={pending}
      className={`${selectClass} w-auto`}
      onChange={(e) => {
        const next = e.target.value as "ADMIN" | "STAFF";
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await setUserRole(id, next);
          if (result.ok) toast.success(result.message);
          else {
            setValue(previous);
            toast.error(result.message);
          }
        });
      }}
    >
      <option value="STAFF">{t("STAFF")}</option>
      <option value="ADMIN">{t("ADMIN")}</option>
    </select>
  );
}

export function ToggleActiveButton({ id, active, kind = "user" }: { id: string; active: boolean; kind?: AccountKind }) {
  const t = useTranslations("admin.users");
  const setActive = kind === "customer" ? setCustomerActive : setUserActive;
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await setActive(id, !active);
          if (result.ok) toast.success(result.message);
          else toast.error(result.message);
        })
      }
    >
      {active ? t("deactivate") : t("activate")}
    </Button>
  );
}
