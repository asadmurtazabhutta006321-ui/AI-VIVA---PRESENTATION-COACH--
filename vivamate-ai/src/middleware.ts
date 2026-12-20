import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "vivamate_session";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/upload",
  "/explainer",
  "/viva",
  "/refiner",
  "/questions",
  "/history",
  "/analytics",
  "/settings",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token || !token.includes(".")) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/upload/:path*",
    "/explainer/:path*",
    "/viva/:path*",
    "/refiner/:path*",
    "/questions/:path*",
    "/history/:path*",
    "/analytics/:path*",
    "/settings/:path*",
  ],
};
