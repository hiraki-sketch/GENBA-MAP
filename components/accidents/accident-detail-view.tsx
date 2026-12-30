import Link from "next/link";

import { AccidentDeleteForm } from "@/components/accidents/accident-delete-form";
import { AccidentDetailBackLink } from "@/components/accidents/accident-detail-back-link";
import { AccidentDetailInfo } from "@/components/accidents/accident-detail-info";
import { AccidentDetailMap } from "@/components/accidents/accident-detail-map";
import type { AccidentRow } from "@/lib/accidents";

type AccidentDetailViewProps = {
  accident: AccidentRow;
};

export function AccidentDetailView({ accident }: AccidentDetailViewProps) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[32px] font-bold leading-[44px] text-white">
            事故詳細
          </h1>
          <p className="flex items-center gap-2">
            <span className="text-xs leading-5 text-[var(--dashboard-ink-soft)]">
              事故番号
            </span>
            <span className="font-mono text-sm font-medium leading-6 text-[var(--dashboard-brand-accent)]">
              {accident.public_id}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/accidents/${accident.public_id}/edit`}
            className="inline-flex items-center rounded-[var(--detail-radius)] bg-[var(--dashboard-brand-accent)] px-3 py-2 text-[13px] font-medium leading-5 text-[var(--dashboard-ink)]"
          >
            編集
          </Link>
          <AccidentDeleteForm publicId={accident.public_id} />
          <AccidentDetailBackLink />
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <AccidentDetailInfo accident={accident} />
        <AccidentDetailMap lat={accident.lat} lng={accident.lng} />
      </div>
    </div>
  );
}
