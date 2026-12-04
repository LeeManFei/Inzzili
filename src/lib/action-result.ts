// What admin server actions send back. Messages are already translated.
export type ActionResult = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  id?: string;
};

export const initialResult: ActionResult = { ok: false, message: "" };
