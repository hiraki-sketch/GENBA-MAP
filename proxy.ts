import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";



const publicPaths = ["/login", "/signup", "/splash"];

export function proxy(request: NextRequest) {
  // Server Action は POST で届く。ここでリダイレクトすると画面側がエラーになるので、
  // ページ表示だけを対象にし、Action は Action 内の requireSession に任せる。
  const isPageView = request.method === "GET" || request.method === "HEAD";

  if (!isPageView || publicPaths.includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  // Cookie の有無だけを見る入口のチェック。
  // セッションが本物かどうかは requireSession が DB で確認する。
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // 認証 API・Next の静的ファイル・public の画像では動かさない。
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|icons/).*)",
  ],
};
