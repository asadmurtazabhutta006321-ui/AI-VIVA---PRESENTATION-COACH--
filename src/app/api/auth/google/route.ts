import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const enabled = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true";

  if (!enabled || !url) {
    return NextResponse.redirect(new URL("/setup?oauth=google", req.url));
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  const redirectTo = `${appUrl}/login`;
  return NextResponse.redirect(
    `${url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`
  );
}
