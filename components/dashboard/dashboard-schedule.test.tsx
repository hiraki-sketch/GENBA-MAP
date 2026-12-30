import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DashboardSchedule } from "@/components/dashboard/dashboard-schedule";
import { accidentStatuses } from "@/lib/accident-constants";

describe("直近の事故の表示", () => {
  it("発生日と事故のステータスをそのまま表示する", () => {
    const html = renderToStaticMarkup(
      createElement(DashboardSchedule, {
        items: accidentStatuses.map((status, index) => ({
          id: `accident-${index}`,
          occurredOn: `2026-10-1${index}`,
          title: "追突",
          locationName: "新居浜市",
          status,
        })),
      })
    );

    accidentStatuses.forEach((status, index) => {
      expect(html).toContain(`>${status}</span>`);
      expect(html).toContain(`>2026-10-1${index}</time>`);
    });
    expect(html).toContain("新居浜市");
    expect(html).not.toContain("予定");
  });

  it("事故がないときは空の案内を表示する", () => {
    const html = renderToStaticMarkup(
      createElement(DashboardSchedule, { items: [] })
    );

    expect(html).toContain("直近の事故はありません。");
  });
});
