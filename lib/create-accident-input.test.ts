import { describe, expect, it } from "vitest";

import { validateCreateAccidentFields } from "@/lib/create-accident-input";

const valid = {
  occurredOn: "2026-11-01",
  locationName: "東京都千代田区",
  accidentType: "追突",
  driverId: "driver-1",
};

describe("validateCreateAccidentFields", () => {
  it("発生日または発生場所が空ならエラー", () => {
    expect(
      validateCreateAccidentFields({ ...valid, occurredOn: "" })
    ).toEqual({
      ok: false,
      error: "発生日と発生場所を入力してください。",
    });

    expect(
      validateCreateAccidentFields({ ...valid, locationName: "" })
    ).toEqual({
      ok: false,
      error: "発生日と発生場所を入力してください。",
    });
  });

  it("事故種別が不正ならエラー", () => {
    expect(
      validateCreateAccidentFields({ ...valid, accidentType: "不正" })
    ).toEqual({
      ok: false,
      error: "事故種別を選択してください。",
    });
  });

  it("ドライバー未選択ならエラー", () => {
    expect(
      validateCreateAccidentFields({ ...valid, driverId: "" })
    ).toEqual({
      ok: false,
      error: "担当ドライバーを選択してください。",
    });
  });

  it("合法なら事故種別を返す", () => {
    expect(validateCreateAccidentFields(valid)).toEqual({
      ok: true,
      accidentType: "追突",
    });
  });
});
