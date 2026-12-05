import { describe, expect, it } from "vitest";

import { readOptionalNumber, readString } from "@/lib/form-fields";

function form(entries: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    formData.set(key, value);
  }
  return formData;
}

describe("readString", () => {
  it("文字列を trim して返す", () => {
    expect(readString(form({ name: "  太郎  " }), "name")).toBe("太郎");
  });

  it("未設定や非文字列は空文字を返す", () => {
    expect(readString(form({}), "name")).toBe("");
  });
});

describe("readOptionalNumber", () => {
  it("空なら null を返す", () => {
    expect(readOptionalNumber(form({ lat: "" }), "lat")).toBeNull();
    expect(readOptionalNumber(form({}), "lat")).toBeNull();
  });

  it("非数なら null を返す", () => {
    expect(readOptionalNumber(form({ lat: "abc" }), "lat")).toBeNull();
  });

  it("有限数なら数値を返す", () => {
    expect(readOptionalNumber(form({ lat: "35.68" }), "lat")).toBe(35.68);
    expect(readOptionalNumber(form({ lng: " 139.76 " }), "lng")).toBe(139.76);
  });
});
