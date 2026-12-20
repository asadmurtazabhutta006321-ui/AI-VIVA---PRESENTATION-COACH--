import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth/crypto";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
