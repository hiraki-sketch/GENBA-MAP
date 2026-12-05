import { describe, expect, it } from "vitest";

import { validateDriverName } from "@/lib/create-driver-input";

describe("validateDriverName", () => {
  it("空や空白のみはエラー", () => {
    expect(validateDriverName("")).toEqual({
      ok: false,
      error: "氏名を入力してください。",
    });
    expect(validateDriverName("   ")).toEqual({
      ok: false,
      error: "氏名を入力してください。",
    });
    expect(validateDriverName(null)).toEqual({
      ok: false,
      error: "氏名を入力してください。",
    });
  });

  it("11文字超はエラー", () => {
    expect(validateDriverName("あ".repeat(11))).toEqual({
      ok: false,
      error: "氏名は10文字以内で入力してください。",
    });
  });

  it("1〜10文字は trim して通す", () => {
    expect(validateDriverName(" 山田太郎 ")).toEqual({
      ok: true,
      name: "山田太郎",
    });
    expect(validateDriverName("あ".repeat(10))).toEqual({
      ok: true,
      name: "あ".repeat(10),
    });
  });
});
