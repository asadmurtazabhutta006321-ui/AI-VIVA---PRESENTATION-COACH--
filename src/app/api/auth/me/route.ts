import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db, sanitizeUser } from "@/lib/db/store";
import { getSystemStatus } from "@/lib/env";

export async function GET() {
  try {
    const status = getSystemStatus();
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null, status });
    }
    const user = await db.findUserById(session.userId);
    if (!user) {
      return NextResponse.json({ user: null, status });
    }
    return NextResponse.json({ user: sanitizeUser(user), status });
  } catch (err) {
    console.error("Me error:", err);
    return NextResponse.json({ user: null, status: getSystemStatus() });
  }
}
