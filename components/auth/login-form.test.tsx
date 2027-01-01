import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/components/auth/login-form";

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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: () => undefined,
    refresh: () => undefined,
  }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: async () => ({ error: null }),
    },
  },
}));

vi.mock("@/components/auth/auth-mark", () => ({
  AuthMark: () => createElement("div", null, "mark"),
}));

describe("LoginForm", () => {
  it("公開の新規登録リンクを出さない", () => {
    const html = renderToStaticMarkup(createElement(LoginForm));

    expect(html).toContain("ログイン");
    expect(html).not.toContain("新規登録");
    expect(html).not.toContain('href="/signup"');
  });
});
