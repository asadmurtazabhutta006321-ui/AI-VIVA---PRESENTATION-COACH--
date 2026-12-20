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
  const explanation = await db.getExplanation(session.userId, id);
  if (!explanation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ explanation });
}
