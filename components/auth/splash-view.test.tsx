import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SplashView } from "@/components/auth/splash-view";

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

vi.mock("@/components/auth/auth-mark", () => ({
  AuthMark: () => createElement("div", null, "mark"),
}));

vi.mock("@/components/auth/splash-map-canvas", () => ({
  SplashMapCanvas: () => createElement("div", null, "map"),
}));

describe("SplashView", () => {
  it("公開のアカウント作成ボタンを出さない", () => {
    const html = renderToStaticMarkup(createElement(SplashView));

    expect(html).toContain("ログイン");
    expect(html).not.toContain("アカウントを作成");
    expect(html).not.toContain('href="/signup"');
  });
});
