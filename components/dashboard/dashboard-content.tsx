import { connection } from "next/server";
import { listAccidents, listAccidentMapPoints } from "@/lib/accidents";
import type { AccidentRow } from "@/lib/accidents";
import { DashboardView } from "./dashboard-view";
import { DashboardMap } from "./dashboard-map";
import type { DashboardScheduleItem } from "./dashboard-schedule";
import type { DashboardSiteRow } from "./dashboard-sites";

function formatDateLabel(date: Date) {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

function guessArea(locationName: string) {
  if (locationName.includes("東京")) return "東京";
  if (locationName.includes("名古屋")) return "名古屋";
  if (locationName.includes("大阪")) return "大阪";
  if (locationName.includes("松山")) return "松山";
  return "その他";
}

function toSiteStatus(status: AccidentRow["status"]): DashboardSiteRow["status"] {
  return status === "対応中" || status === "対応済" ? "稼働中" : "準備中";
}

function formatOccurred(occurredOn: string) {
  const [, month, day] = occurredOn.split("-");
  if (!month || !day) return occurredOn;
  return `${Number(month)}/${Number(day)}`;
}

function buildSites(accidents: AccidentRow[]): DashboardSiteRow[] {
  return accidents.slice(0, 3).map((accident) => ({
    id: accident.id,
    name: accident.location_name,
    area: guessArea(accident.location_name),
    status: toSiteStatus(accident.status),
    occurredOn: accident.occurred_on,
  }));
}

function buildSchedule(accidents: AccidentRow[]): DashboardScheduleItem[] {
  return accidents.slice(0, 3).map((accident) => ({
    id: accident.id,
    occurredOn: accident.occurred_on,
    title: accident.summary?.trim() || accident.accident_type,
    locationName: accident.location_name,
    status: accident.status,
  }));
}

function buildResponseSummary(accidents: AccidentRow[]) {
  const latestDone = accidents.find((accident) => accident.status === "対応済");
  if (latestDone) {
    return {
      title: "初動対応完了",
      hint: `最新：${formatOccurred(latestDone.occurred_on)}｜${latestDone.location_name}`,
    };
  }

  const pending = accidents.filter((accident) => accident.status === "未対応").length;
  if (pending > 0) {
    return {
      title: `未対応 ${pending}件`,
      hint: "要対応の事故があります",
    };
  }

  return {
    title: "対応待ちなし",
    hint: "直近の対応履歴はありません",
  };
}

export async function DashboardContent() {
  await connection();
  const [accidents, points] = await Promise.all([
    listAccidents(),
    listAccidentMapPoints(),
  ]);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")!.value;
  const month = parts.find((part) => part.type === "month")!.value;
  const response = buildResponseSummary(accidents);

  return (
    <DashboardView
      total={accidents.length}
      thisMonth={
        accidents.filter((accident) =>
          accident.occurred_on.startsWith(`${year}-${month}`)
        ).length
      }
      monthLabel={`${year}年${Number(month)}月`}
      responseTitle={response.title}
      responseHint={response.hint}
      sites={buildSites(accidents)}
      schedule={buildSchedule(accidents)}
      mapPreview={<DashboardMap points={points} />}
    />
  );
}

export function getDashboardDateLabel() {
  return formatDateLabel(new Date());
}
