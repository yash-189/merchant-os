import { type NextRequest, NextResponse } from "next/server";
import { safeRedirectPath } from "@/features/auth";
import { SessionCookie } from "@/lib/cookies";
import { Routes, SIGNED_IN_ROUTES } from "@/lib/routes";

// Quick redirect for signed-out users and signed-in /login visits.
// The real check is requireSession() in the (app) layout.

const needsSession = (pathname: string) =>
  SIGNED_IN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SessionCookie.refresh);

  if (pathname === Routes.login) {
    if (hasSession) {
      const target = safeRedirectPath(request.nextUrl.searchParams.get("next"));
      return NextResponse.redirect(new URL(target, request.url));
    }
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  }

  if (needsSession(pathname) && !hasSession) {
    const loginUrl = new URL(Routes.login, request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

// Matcher values must be literals, so the protected paths live in
// lib/routes and are checked above.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
