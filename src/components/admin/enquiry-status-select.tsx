"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setEnquiryStatus } from "@/app/actions/enquiries";
import { cn } from "@/lib/utils";

const STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
type Status = (typeof STATUSES)[number];

export function EnquiryStatusSelect({ id, status, label }: { id: string; status: Status; label: string }) {
  const t = useTranslations("admin.enquiryStatus");
  const [value, setValue] = useState<Status>(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label={label}
      value={value}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as Status;
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await setEnquiryStatus(id, next);
          if (result.ok) toast.success(result.message);
          else {
            setValue(previous);
            toast.error(result.message);
          }
        });
      }}
      className={cn(
        "h-9 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        value === "NEW" && "border-brass bg-brass text-black",
        value === "CONTACTED" && "border-line bg-brass-wash text-black",
        value === "CLOSED" && "border-line bg-white text-stone",
      )}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{t(s)}</option>
      ))}
    </select>
  );
}
