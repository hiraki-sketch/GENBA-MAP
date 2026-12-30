import Link from "next/link";

import { DashboardMetrics } from "./dashboard-metrics";
import {
  DashboardSchedule,
  type DashboardScheduleItem,
} from "./dashboard-schedule";
import { DashboardSites, type DashboardSiteRow } from "./dashboard-sites";

type DashboardViewProps = {
  mapPreview: React.ReactNode;
  sites: DashboardSiteRow[];
  schedule: DashboardScheduleItem[];
  total: number;
  thisMonth: number;
  monthLabel: string;
  responseTitle: string;
  responseHint: string;
};

export function DashboardView({
  mapPreview,
  sites,
  schedule,
  total,
  thisMonth,
  monthLabel,
  responseTitle,
  responseHint,
}: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-5">
      <DashboardMetrics
        total={total}
        thisMonth={thisMonth}
        monthLabel={monthLabel}
        responseTitle={responseTitle}
        responseHint={responseHint}
      />

      <DashboardSites sites={sites} totalCount={total} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section
          aria-labelledby="dashboard-map"
          className="overflow-hidden rounded-xl border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)]"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-2.5">
            <h2
              id="dashboard-map"
              className="text-base font-bold text-[var(--dashboard-ink)]"
            >
              事故エリア
            </h2>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[var(--dashboard-badge-cool)] px-2 py-1 text-xs font-medium text-[var(--dashboard-accent-cool)]">
              
              </span>
              <Link
                href="/map"
                className="text-xs font-medium text-[var(--dashboard-accent-cool)]"
              >
                拡大
              </Link>
            </div>
          </div>
          <div className="relative h-44 overflow-hidden bg-[var(--dashboard-map-tint)] sm:h-48">
            {mapPreview}
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-md bg-[var(--dashboard-bg)] px-2 py-1">
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-[var(--dashboard-route)]"
              />
              <span className="text-xs font-medium text-white">
                東京 → 名古屋 → 大阪
              </span>
            </div>
          </div>
        </section>

        <DashboardSchedule items={schedule} />
      </div>
    </div>
  );
}
