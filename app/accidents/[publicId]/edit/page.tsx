import { connection } from "next/server";
import Link from "next/link";

import { AccidentDetailNotFound } from "@/components/accidents/accident-detail-not-found";
import { AccidentEditForm } from "@/components/accidents/accident-edit-form";
import { AppShell } from "@/components/layout/app-shell";
import { PageCanvas } from "@/components/layout/page-canvas";
import { getAccidentByPublicId, type AccidentRow } from "@/lib/accidents";
import { listDrivers } from "@/lib/drivers";

export default async function AccidentEditPage(
  props: PageProps<"/accidents/[publicId]/edit">
) {
  await connection();
  const { publicId } = await props.params;

  let accident: AccidentRow | null = null;
  let drivers: Awaited<ReturnType<typeof listDrivers>> = [];
  let connectionError: string | null = null;

  try {
    const [nextAccident, nextDrivers] = await Promise.all([
      getAccidentByPublicId(publicId),
      listDrivers(),
    ]);
    accident = nextAccident;
    drivers = nextDrivers;
  } catch (error) {
    connectionError =
      error instanceof Error
        ? error.message
        : "データベースに接続できません。";
  }

  return (
    <AppShell>
      <PageCanvas tone="dashboard" width="full">
        {connectionError ? (
          <p className="text-sm text-[var(--detail-status-pending-text)]">
            {connectionError}
          </p>
        ) : accident ? (
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-1">
                <h1 className="text-[32px] font-bold leading-[44px] text-white">
                  事故を編集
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
              <Link
                href={`/accidents/${accident.public_id}`}
                className="inline-flex items-center rounded-[var(--detail-radius)] border border-[var(--detail-nav-border)] bg-[var(--dashboard-header)] px-3 py-2 text-[13px] font-medium leading-5 text-[var(--dashboard-ink-soft)]"
              >
                詳細に戻る
              </Link>
            </div>
            <AccidentEditForm accident={accident} drivers={drivers} />
          </div>
        ) : (
          <AccidentDetailNotFound />
        )}
      </PageCanvas>
    </AppShell>
  );
}
