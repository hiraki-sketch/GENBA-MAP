type DashboardMetricsProps = {
  total: number;
  thisMonth: number;
  monthLabel: string;
  responseTitle: string;
  responseHint: string;
};

export function DashboardMetrics({
  total,
  thisMonth,
  monthLabel,
  responseTitle,
  responseHint,
}: DashboardMetricsProps) {
  const cards = [
    {
      label: "事故発生件数",
      value: `${total}件`,
      valueClass: "text-[var(--dashboard-ink)] text-[28px]",
      hint: "累計",
    },
    {
      label: "今月の事故件数",
      value: `${thisMonth}件`,
      valueClass: "text-[var(--dashboard-accent-warm)] text-[28px]",
      hint: monthLabel,
    },
    {
      label: "対応状況",
      value: responseTitle,
      valueClass: "text-[var(--dashboard-accent-cool)] text-xl",
      hint: responseHint,
    },
  ] as const;

  return (
    <section
      aria-labelledby="dashboard-metrics"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      <h2 id="dashboard-metrics" className="sr-only">
        指標
      </h2>
      {cards.map((card) => (
        <article
          key={card.label}
          className="flex flex-col gap-1.5 rounded-xl border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] px-4 py-3"
        >
          <p className="text-xs font-medium text-[var(--dashboard-ink-muted)]">
            {card.label}
          </p>
          <p className={`font-bold leading-8 ${card.valueClass}`}>{card.value}</p>
          <p className="text-xs text-[var(--dashboard-ink-muted)]">{card.hint}</p>
        </article>
      ))}
    </section>
  );
}
