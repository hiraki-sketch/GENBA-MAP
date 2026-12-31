import Image from "next/image";

import { AccidentStatusForm } from "@/components/accidents/accident-status-form";
import type { AccidentRow, AccidentStatus } from "@/lib/accidents";
import {
  displayAccidentText,
  formatAccidentCoordinate,
  formatAccidentDateTime,
} from "@/lib/accident-detail-display";
import { cn } from "@/lib/utils";

const statusStyles: Record<
  AccidentStatus,
  { className: string; dotClassName: string }
> = {
  未対応: {
    className:
      "bg-[var(--detail-status-pending-bg)] text-[var(--detail-status-pending-text)]",
    dotClassName: "bg-[var(--detail-status-pending-text)]",
  },
  対応中: {
    className:
      "bg-[var(--detail-status-active-bg)] text-[var(--detail-status-active-text)]",
    dotClassName: "bg-[var(--detail-status-active-text)]",
  },
  対応済: {
    className:
      "bg-[var(--detail-status-done-bg)] text-[var(--detail-status-done-text)]",
    dotClassName: "bg-[var(--detail-status-done-text)]",
  },
};

type DetailRowProps = {
  label: string;
  children: React.ReactNode;
  align?: "center" | "start";
};

function DetailRow({ label, children, align = "center" }: DetailRowProps) {
  return (
    <div
      className={cn(
        "flex gap-3 border-t border-[var(--dashboard-surface-border)] py-2.5",
        align === "start" ? "items-start" : "items-center"
      )}
    >
      <p className="w-[92px] shrink-0 text-[13px] font-medium leading-5 text-[var(--dashboard-ink-muted)] lg:w-[116px]">
        {label}
      </p>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

type AccidentDetailInfoProps = {
  accident: AccidentRow;
};

export function AccidentDetailInfo({ accident }: AccidentDetailInfoProps) {
  const status = statusStyles[accident.status];
  const latLabel = formatAccidentCoordinate(accident.lat);
  const lngLabel = formatAccidentCoordinate(accident.lng);
  const summary = displayAccidentText(accident.summary, "未入力");
  const summaryEmpty = summary === "未入力";

  return (
    <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] p-4 lg:p-6">
      <h2 className="text-lg font-bold leading-7 text-[var(--dashboard-ink)]">
        事故の情報
      </h2>

      <div className="flex flex-col">
        <DetailRow label="ステータス">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex h-5 items-center gap-1 rounded-md px-2 text-[13px] font-medium leading-5",
                status.className
              )}
            >
              {accident.status === "未対応" ? (
                <Image
                  src="/icons/accidents/detail-status-dot.svg"
                  alt=""
                  width={6}
                  height={6}
                  className="size-1.5"
                  unoptimized
                />
              ) : (
                <span className={cn("size-1.5 rounded-full", status.dotClassName)} />
              )}
              {accident.status}
            </span>
            <AccidentStatusForm
              key={accident.status}
              publicId={accident.public_id}
              status={accident.status}
            />
          </div>
        </DetailRow>

        <DetailRow label="発生日">
          <p className="font-mono text-sm font-medium leading-6 text-[var(--dashboard-ink)]">
            {accident.occurred_on}
          </p>
        </DetailRow>

        <DetailRow label="発生場所">
          <p className="break-all text-sm leading-6 text-[var(--dashboard-ink)]">
            {displayAccidentText(accident.location_name, "未設定")}
          </p>
        </DetailRow>

        <DetailRow label="事故種別">
          <span className="inline-flex h-5 items-center rounded-md bg-[var(--dashboard-badge-cool)] px-2 text-[13px] font-medium leading-5 text-[var(--dashboard-accent-cool)]">
            {accident.accident_type}
          </span>
        </DetailRow>

        <DetailRow label="担当ドライバー">
          <p className="text-sm leading-6 text-[var(--dashboard-ink)]">
            {displayAccidentText(accident.driver_name, "未設定")}
          </p>
        </DetailRow>

        <DetailRow label="事故概要" align="start">
          <p
            className={cn(
              "whitespace-pre-wrap text-sm leading-6",
              summaryEmpty
                ? "text-[var(--dashboard-ink-muted)]"
                : "text-[var(--dashboard-ink)]"
            )}
          >
            {summary}
          </p>
        </DetailRow>

        <DetailRow label="緯度">
          <p
            className={cn(
              "text-sm leading-6",
              accident.lat === null
                ? "text-[var(--dashboard-ink-muted)]"
                : "font-mono font-medium text-[var(--dashboard-ink)]"
            )}
          >
            {latLabel}
          </p>
        </DetailRow>

        <DetailRow label="経度">
          <p
            className={cn(
              "text-sm leading-6",
              accident.lng === null
                ? "text-[var(--dashboard-ink-muted)]"
                : "font-mono font-medium text-[var(--dashboard-ink)]"
            )}
          >
            {lngLabel}
          </p>
        </DetailRow>

        <DetailRow label="登録日時">
          <p className="font-mono text-sm font-medium leading-6 text-[var(--dashboard-ink)]">
            {formatAccidentDateTime(accident.created_at)}
          </p>
        </DetailRow>

        <DetailRow label="更新日時">
          <p className="font-mono text-sm font-medium leading-6 text-[var(--dashboard-ink)]">
            {formatAccidentDateTime(accident.updated_at)}
          </p>
        </DetailRow>
      </div>
    </section>
  );
}
