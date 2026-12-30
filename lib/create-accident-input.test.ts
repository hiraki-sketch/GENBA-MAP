import { describe, expect, it } from "vitest";

import {
  validateAccidentStatus,
  validateCreateAccidentFields,
  validateUpdateAccidentFields,
} from "@/lib/create-accident-input";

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

  it("住所で使う記号混在の発生場所は通す", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "新居浜市坂井町2-1（国道11号）",
      })
    ).toEqual({
      ok: true,
      accidentType: "追突",
    });
  });

  it("ひらがな・カタカナ・漢字の発生場所は通す", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "しんにいはまし 三津屋東インター",
      })
    ).toEqual({
      ok: true,
      accidentType: "追突",
    });
  });

  it("英字を含む発生場所はエラー", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "海老名SA付近",
      })
    ).toEqual({
      ok: false,
      error: "発生場所は日本語で入力してください。",
    });

    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "Tokyo",
      })
    ).toEqual({
      ok: false,
      error: "発生場所は日本語で入力してください。",
    });
  });

  it("長文の発生場所はエラー", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "あ".repeat(81),
      })
    ).toEqual({
      ok: false,
      error: "発生場所は80文字以内で入力してください。",
    });
  });

  it("上限ちょうどの発生場所は通す", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "あ".repeat(80),
      })
    ).toEqual({
      ok: true,
      accidentType: "追突",
    });
  });

  it("記号が混ざった長文の発生場所はエラー", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName:
          "新居浜市fqjwiefo:fqewjfijqweifjqopwejfoqwpejofjqwopejfopqwjeopfjwopejfw",
      })
    ).toEqual({
      ok: false,
      error: "発生場所は日本語で入力してください。",
    });
  });

  it("HTML記号を含む発生場所はエラー", () => {
    expect(
      validateCreateAccidentFields({
        ...valid,
        locationName: "<script>alert(1)</script>",
      })
    ).toEqual({
      ok: false,
      error: "発生場所は日本語で入力してください。",
    });
  });
});

describe("validateUpdateAccidentFields", () => {
  it("登録と同じ必須チェックをする", () => {
    expect(
      validateUpdateAccidentFields({ ...valid, driverId: "" })
    ).toEqual({
      ok: false,
      error: "担当ドライバーを選択してください。",
    });
  });

  it("登録と同じ長文・記号チェックをする", () => {
    expect(
      validateUpdateAccidentFields({
        ...valid,
        locationName: "あ".repeat(81),
      })
    ).toEqual({
      ok: false,
      error: "発生場所は80文字以内で入力してください。",
    });

    expect(
      validateUpdateAccidentFields({
        ...valid,
        locationName:
          "新居浜市fqjwiefo:fqewjfijqweifjqopwejfoqwpejofjqwopejfopqwjeopfjwopejfw",
      })
    ).toEqual({
      ok: false,
      error: "発生場所は日本語で入力してください。",
    });
  });
});

describe("validateAccidentStatus", () => {
  it("不正なステータスならエラー", () => {
    expect(validateAccidentStatus("完了")).toEqual({
      ok: false,
      error: "ステータスを選択してください。",
    });
  });

  it("合法ならステータスを返す", () => {
    expect(validateAccidentStatus("対応中")).toEqual({
      ok: true,
      status: "対応中",
    });
  });
});
