"use client";

import { useActionState, useState } from "react";

import { deleteAccidentAction } from "@/app/accidents/actions";

type AccidentDeleteFormProps = {
  publicId: string;
};

export function AccidentDeleteForm({ publicId }: AccidentDeleteFormProps) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    deleteAccidentAction,
    null
  );

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center rounded-[var(--detail-radius)] border border-[var(--detail-status-pending-text)] px-3 py-2 text-[13px] font-medium leading-5 text-[var(--detail-status-pending-text)]"
      >
        削除
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="publicId" value={publicId} />
      <p className="text-xs leading-5 text-[var(--dashboard-ink-soft)]">
        一覧から外します。記録は残ります。
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex items-center rounded-[var(--detail-radius)] border border-[var(--detail-nav-border)] bg-[var(--dashboard-header)] px-3 py-2 text-[13px] font-medium leading-5 text-[var(--dashboard-ink-soft)]"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center rounded-[var(--detail-radius)] bg-[var(--detail-status-pending-text)] px-3 py-2 text-[13px] font-medium leading-5 text-white disabled:opacity-50"
        >
          {pending ? "削除中..." : "削除する"}
        </button>
      </div>
      {state?.error ? (
        <p className="text-xs text-[var(--detail-status-pending-text)]">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
