import { cn } from "@/lib/utils";

export type DashboardSiteRow = {
  id: string;
  name: string;
  area: string;
  status: "稼働中" | "準備中";
  occurredOn: string;
};

type DashboardSitesProps = {
  sites: DashboardSiteRow[];
  totalCount: number;
};

export function DashboardSites({ sites, totalCount }: DashboardSitesProps) {
  return (
    <section
      aria-labelledby="dashboard-sites"
      className="overflow-hidden rounded-xl border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)]"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2.5">
        <h2
          id="dashboard-sites"
          className="text-base font-bold text-[var(--dashboard-ink)]"
        >
          一覧
        </h2>
        <p className="text-xs font-medium text-[var(--dashboard-ink-muted)]">
          主要{sites.length}件 / 全{totalCount}件
        </p>
      </div>

      <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-3 bg-[var(--dashboard-table-head)] px-4 py-1.5 text-xs text-white sm:grid">
        <span></span>
        <span>エリア</span>
        <span>対応状況</span>
        <span>発生日時</span>
      </div>

      {sites.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-[var(--dashboard-ink-muted)]">
          事故がまだ登録されていません。
        </p>
      ) : (
        <ul className="divide-y divide-[var(--dashboard-surface-border)]">
          {sites.map((site) => (
            <li
              key={site.id}
              className="grid grid-cols-1 gap-1 px-4 py-2 text-xs sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] sm:items-center sm:gap-3"
            >
              <p className="min-w-0 break-all font-medium text-[var(--dashboard-ink)]">
                {site.name}
              </p>
              <p className="text-[var(--dashboard-ink-muted)]">{site.area}</p>
              <p
                className={cn(
                  "flex items-center gap-2 font-medium",
                  site.status === "稼働中"
                    ? "text-[var(--dashboard-accent-warm)]"
                    : "text-[var(--dashboard-accent-cool)]"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    site.status === "稼働中"
                      ? "bg-[var(--dashboard-status-active)]"
                      : "bg-[var(--dashboard-status-prep)]"
                  )}
                />
                {site.status}
              </p>
              <p className="text-[var(--dashboard-ink-muted)]">{site.occurredOn}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
