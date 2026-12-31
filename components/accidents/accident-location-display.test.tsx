import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { AccidentDetailInfo } from "@/components/accidents/accident-detail-info";
import { AccidentsTable } from "@/components/accidents/accidents-table";
import { DashboardSites } from "@/components/dashboard/dashboard-sites";
import type { AccidentRow } from "@/lib/accidents";

vi.mock("next/image", () => ({
  default: function MockImage({ alt }: { alt?: string }) {
    return createElement("img", { alt: alt ?? "" });
  },
}));

vi.mock("next/link", () => ({
  default: function MockLink({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) {
    return createElement("a", { href, className }, children);
  },
}));

vi.mock("@/app/accidents/actions", () => ({
  updateAccidentStatusAction: async () => null,
}));

const LONG_LOCATION = "あ".repeat(80);
const MIXED_LOCATION = "新居浜市坂井町2-1（国道11号）";
const HTML_LOCATION = '<img src=x onerror=alert(1)>';

function accident(locationName: string): AccidentRow {
  return {
    id: "accident-1",
    public_id: "ACC-001",
    occurred_on: "2026-10-17",
    location_name: locationName,
    accident_type: "単独",
    summary: null,
    lat: 33.9,
    lng: 133.0,
    status: "未対応",
    driver_id: "driver-1",
    driver_name: "佐藤 健一",
    created_by: null,
    created_at: new Date("2026-10-16T06:51:00.000Z"),
    updated_at: new Date("2026-10-16T06:51:00.000Z"),
  };
}

describe("発生場所の表示", () => {
  it("一覧は長文を省略表示し、全文はDOMに残す", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentsTable, {
        accidents: [accident(LONG_LOCATION)],
      })
    );

    expect(html).toContain(LONG_LOCATION);
    expect(html).toContain("max-w-[200px]");
    expect(html).toContain("truncate");
  });

  it("一覧は記号混在の発生場所をそのまま出す", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentsTable, {
        accidents: [accident(MIXED_LOCATION)],
      })
    );

    expect(html).toContain(MIXED_LOCATION);
  });

  it("一覧はHTML記号をエスケープして表示崩れと混入を防ぐ", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentsTable, {
        accidents: [accident(HTML_LOCATION)],
      })
    );

    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img src=x onerror=alert(1)>");
  });

  it("詳細は長文を折り返して全文表示する", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentDetailInfo, {
        accident: accident(LONG_LOCATION),
      })
    );

    expect(html).toContain(LONG_LOCATION);
    expect(html).toContain("break-all");
    expect(html).toContain("min-w-0");
  });

  it("詳細は記号混在の発生場所を折り返して出す", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentDetailInfo, {
        accident: accident(MIXED_LOCATION),
      })
    );

    expect(html).toContain(MIXED_LOCATION);
    expect(html).toContain("break-all");
  });

  it("詳細はHTML記号をエスケープする", () => {
    const html = renderToStaticMarkup(
      createElement(AccidentDetailInfo, {
        accident: accident(HTML_LOCATION),
      })
    );

    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img src=x onerror=alert(1)>");
  });

  it("ダッシュボードの現場名は長文を折り返す", () => {
    const html = renderToStaticMarkup(
      createElement(DashboardSites, {
        sites: [
          {
            id: "site-1",
            name: LONG_LOCATION,
            area: "その他",
            status: "準備中",
            occurredOn: "2026-10-17",
          },
        ],
        totalCount: 1,
      })
    );

    expect(html).toContain(LONG_LOCATION);
    expect(html).toContain("break-all");
    expect(html).toContain("min-w-0");
  });

  it("ダッシュボード一覧の列見出しは発生日時で、発生日を表示する", () => {
    const html = renderToStaticMarkup(
      createElement(DashboardSites, {
        sites: [
          {
            id: "site-1",
            name: MIXED_LOCATION,
            area: "その他",
            status: "準備中",
            occurredOn: "2026-10-17",
          },
        ],
        totalCount: 1,
      })
    );

    expect(html).toContain("発生日時");
    expect(html).toContain("2026-10-17");
    expect(html).not.toContain("担当者");
  });
});
