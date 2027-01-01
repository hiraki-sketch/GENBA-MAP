import { describe, expect, it, vi } from "vitest";

const redirect = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  redirect,
}));

describe("SignupPage", () => {
  it("公開の新規登録画面はログインへ送る", async () => {
    const { default: SignupPage } = await import("./page");

    SignupPage();

    expect(redirect).toHaveBeenCalledWith("/login");
  });
});
