import { describe, expect, it } from "vitest";

import {
  displayAccidentText,
  formatAccidentCoordinate,
  formatAccidentDateTime,
} from "@/lib/accident-detail-display";

describe("formatAccidentCoordinate", () => {
  it("小数点以下6桁で返す", () => {
    expect(formatAccidentCoordinate(35.123456)).toBe("35.123456");
    expect(formatAccidentCoordinate(139.1)).toBe("139.100000");
  });

  it("未設定なら「未設定」", () => {
    expect(formatAccidentCoordinate(null)).toBe("未設定");
  });
});

describe("formatAccidentDateTime", () => {
  it("Asia/Tokyo の YYYY-MM-DD HH:mm で返す", () => {
    expect(formatAccidentDateTime("2026-05-18T00:12:00.000Z")).toBe(
      "2026-05-18 09:12"
    );
  });
});

describe("displayAccidentText", () => {
  it("空なら指定の空表示にする", () => {
    expect(displayAccidentText("  ", "未入力")).toBe("未入力");
    expect(displayAccidentText(null, "未設定")).toBe("未設定");
    expect(displayAccidentText("田中 浩二", "未設定")).toBe("田中 浩二");
  });

  it("長文の発生場所はそのまま返す", () => {
    const locationName = "あ".repeat(80);
    expect(displayAccidentText(locationName, "未設定")).toBe(locationName);
  });

  it("住所で使う記号混在の発生場所はそのまま返す", () => {
    expect(
      displayAccidentText("新居浜市坂井町2-1（国道11号）", "未設定")
    ).toBe("新居浜市坂井町2-1（国道11号）");
  });
});
