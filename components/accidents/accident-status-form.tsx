"use client";

import { useActionState, useState, useTransition } from "react";

import { updateAccidentStatusAction } from "@/app/accidents/actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  accidentStatuses,
  type AccidentStatus,
} from "@/lib/accident-constants";

type AccidentStatusFormProps = {
  publicId: string;
  status: AccidentStatus;
};

export function AccidentStatusForm({
  publicId,
  status,
}: AccidentStatusFormProps) {
  const [value, setValue] = useState(status);
  const [state, formAction, pending] = useActionState(
    updateAccidentStatusAction,
    null
  );
  const [isPending, startTransition] = useTransition();
  const busy = pending || isPending;

  function handleChange(next: string) {
    const nextStatus = next as AccidentStatus;
    setValue(nextStatus);

    const formData = new FormData();
    formData.set("publicId", publicId);
    formData.set("status", nextStatus);

    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Select value={value} disabled={busy} onValueChange={handleChange}>
        <SelectTrigger className="h-8 w-[140px] rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {accidentStatuses.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {state?.error ? (
        <p className="text-xs text-[var(--detail-status-pending-text)]">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
