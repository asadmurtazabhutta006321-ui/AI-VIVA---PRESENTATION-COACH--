import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const viva = await db.getVivaSession(session.userId, id);
  if (!viva) return NextResponse.json({ error: "Viva session not found." }, { status: 404 });
  return NextResponse.json({ session: viva });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const ok = await db.deleteVivaSession(session.userId, id);
  return NextResponse.json({ ok });
}
