"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";

const AccidentDetailMapPreview = dynamic(
  () =>
    import("@/components/accidents/accident-detail-map-preview").then(
      (mod) => mod.AccidentDetailMapPreview
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-full min-h-[252px] bg-[var(--dashboard-badge-cool)] md:min-h-[364px]" />
    ),
  }
);

type AccidentDetailMapProps = {
  lat: number | null;
  lng: number | null;
};

export function AccidentDetailMap({ lat, lng }: AccidentDetailMapProps) {
  const hasLocation = lat !== null && lng !== null;

  return (
    <section className="flex w-full flex-col gap-4 rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] p-4 lg:w-[512px] lg:shrink-0 lg:self-stretch lg:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold leading-7 text-[var(--dashboard-ink)]">
          発生地点
        </h2>
        {hasLocation ? (
          <Link
            href="/map"
            className="inline-flex items-center gap-1 text-[13px] font-medium leading-5 text-[var(--dashboard-accent-cool)]"
          >
            マップで見る
            <Image
              src="/icons/accidents/detail-map-arrow.svg"
              alt=""
              width={16}
              height={16}
              className="size-4"
              unoptimized
            />
          </Link>
        ) : null}
      </div>

      {hasLocation ? (
        <>
          <div className="h-[252px] overflow-hidden rounded-[var(--detail-radius)] lg:h-[364px]">
            <AccidentDetailMapPreview lat={lat} lng={lng} />
          </div>
          <p className="text-right text-xs leading-5 text-[var(--dashboard-ink-muted)]">
            © OpenStreetMap contributors
          </p>
        </>
      ) : (
        <div className="flex h-[252px] flex-col items-center justify-center gap-3 rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-badge-cool)] lg:h-[364px]">
          <Image
            src="/icons/accidents/detail-empty-pin.svg"
            alt=""
            width={32}
            height={32}
            className="size-8"
            unoptimized
          />
          <p className="text-sm leading-6 text-[var(--dashboard-ink-muted)]">
            地点は登録されていません
          </p>
        </div>
      )}
    </section>
  );
}
