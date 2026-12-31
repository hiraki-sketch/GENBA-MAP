import { connection } from "next/server";

import { AccidentDetailNotFound } from "@/components/accidents/accident-detail-not-found";
import { AccidentDetailView } from "@/components/accidents/accident-detail-view";
import { AppShell } from "@/components/layout/app-shell";
import { PageCanvas } from "@/components/layout/page-canvas";
import {
  getAccidentByPublicId,
  type AccidentRow,
} from "@/lib/accidents";

export default async function AccidentDetailPage(
  props: PageProps<"/accidents/[publicId]">
) {
  await connection();
  const { publicId } = await props.params;

  let accident: AccidentRow | null = null;
  let connectionError: string | null = null;

  try {
    accident = await getAccidentByPublicId(publicId);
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
          <AccidentDetailView accident={accident} />
        ) : (
          <AccidentDetailNotFound />
        )}
      </PageCanvas>
    </AppShell>
  );
}
