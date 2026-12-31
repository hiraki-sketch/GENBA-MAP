import Image from "next/image";

type DashboardHeaderProps = {
  dateLabel: string;
};

export function DashboardHeader({ dateLabel }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4 rounded-md bg-[var(--dashboard-header)] px-4 py-2">
        <div className="flex items-center gap-3">
          <Image
            src="/icons/brand/logo.png"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full object-cover"
          />
          <p className="flex items-center gap-1 text-base font-bold leading-6">
            <span className="text-white">GENBA</span>
            <span className="text-[var(--dashboard-brand-accent)]">MAP</span>
          </p>
        </div>
        <span className="rounded-md bg-[var(--dashboard-chip)] px-2 py-1 text-xs font-medium text-[var(--dashboard-chip-text)]">
          ダッシュボード
        </span>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold leading-9 text-white">
            ダッシュボード
          </h1>
          <p className="text-sm text-[var(--dashboard-ink-soft)]">
            事故の詳細、件数の確認ができます。
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <p className="text-sm font-medium text-white">{dateLabel}</p>
          <p className="text-xs text-[var(--dashboard-ink-soft)]">サンプルデータ</p>
        </div>
      </header>
    </div>
  );
}
