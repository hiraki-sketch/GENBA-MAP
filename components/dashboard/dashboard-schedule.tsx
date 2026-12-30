import type { AccidentStatus } from "@/lib/accident-constants";
import { cn } from "@/lib/utils";

export type DashboardScheduleItem = {
  id: string;
  occurredOn: string;
  title: string;
  locationName: string;
  status: AccidentStatus;
};

const statusStyles: Record<AccidentStatus, string> = {
  未対応:
    "bg-[var(--dashboard-badge-pending)] text-[var(--dashboard-badge-pending-text)]",
  対応中:
    "bg-[var(--dashboard-badge-cool)] text-[var(--dashboard-badge-cool-text)]",
  対応済:
    "bg-[var(--dashboard-badge-done)] text-[var(--dashboard-badge-done-text)]",
};

type DashboardScheduleProps = {
  items: DashboardScheduleItem[];
};

export function DashboardSchedule({ items }: DashboardScheduleProps) {
  return (
    <section
      aria-labelledby="dashboard-schedule"
      className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)]"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <h2
          id="dashboard-schedule"
          className="text-base font-bold text-[var(--dashboard-ink)]"
        >
          直近の事故
        </h2>
        <p className="text-xs font-medium text-[var(--dashboard-ink-muted)]">
          {items.length}件
        </p>
      </div>

      {items.length === 0 ? (
        <p className="border-t border-[var(--dashboard-surface-border)] px-4 py-8 text-center text-sm text-[var(--dashboard-ink-muted)]">
          直近の事故はありません。
        </p>
      ) : (
        <ul className="divide-y divide-[var(--dashboard-surface-border)] border-t border-[var(--dashboard-surface-border)]">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <time
                  dateTime={item.occurredOn}
                  className="block text-xs font-bold text-[var(--dashboard-accent-cool)]"
                >
                  {item.occurredOn}
                </time>
                <p className="truncate text-sm font-medium text-[var(--dashboard-ink)]">
                  {item.title}
                </p>
                <p className="truncate text-xs text-[var(--dashboard-ink-muted)]">
                  {item.locationName}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-md px-2 py-1 text-xs font-medium",
                  statusStyles[item.status]
                )}
              >
                {item.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
