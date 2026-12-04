"use client";

import { startTransition } from "react";

/**
 * onSubmit handler for forms that use useActionState.
 * React resets a form's fields after an `action` submission; submitting this way
 * keeps what the person typed, so a validation error doesn't wipe the form.
 * Keep `action={action}` on the form too: it still works before JavaScript loads.
 */
export function submitWith(dispatch: (formData: FormData) => void) {
  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };
}
