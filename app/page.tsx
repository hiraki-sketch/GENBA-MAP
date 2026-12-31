import { Suspense } from "react";
import {
  DashboardContent,
  getDashboardDateLabel,
} from "@/components/dashboard/dashboard-content";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AppShell } from "@/components/layout/app-shell";
import { PageCanvas } from "@/components/layout/page-canvas";

export default function Home() {
  return (
    <AppShell>
      <PageCanvas tone="dashboard">
        <div className="flex flex-col gap-5">
          <DashboardHeader dateLabel={getDashboardDateLabel()} />
          <Suspense
            fallback={
              <p role="status" className="py-8 text-sm text-[var(--dashboard-ink-soft)]">
                読み込み中です...
              </p>
            }
          >
            <DashboardContent />
          </Suspense>
        </div>
      </PageCanvas>
    </AppShell>
  );
}
