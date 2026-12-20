import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";

export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await db.clearUserData(session.userId);
  return NextResponse.json({ ok: true });
}
