"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitWith } from "@/lib/submit-with";

export function LoginForm() {
  const t = useTranslations("login");
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: false });

  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required className="h-11" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required className="h-11" />
      </div>
      <div aria-live="polite">{state.error && <p className="text-sm text-destructive">{t("error")}</p>}</div>
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
