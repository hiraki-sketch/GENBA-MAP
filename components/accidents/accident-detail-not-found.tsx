import Image from "next/image";

import { AccidentDetailBackLink } from "@/components/accidents/accident-detail-back-link";

export function AccidentDetailNotFound() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-[32px] font-bold leading-[44px] text-white">
        事故詳細
      </h1>
      <div className="flex min-h-[440px] flex-col items-center justify-center gap-4 rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] px-6">
        <div className="rounded-[var(--detail-radius)] bg-[var(--dashboard-badge-cool)] p-3">
          <Image
            src="/icons/accidents/detail-not-found.svg"
            alt=""
            width={28}
            height={28}
            className="size-7"
            unoptimized
          />
        </div>
        <p className="text-lg font-bold leading-7 text-[var(--dashboard-ink)]">
          事故が見つかりません
        </p>
        <AccidentDetailBackLink tone="on-card" />
      </div>
    </div>
  );
}
