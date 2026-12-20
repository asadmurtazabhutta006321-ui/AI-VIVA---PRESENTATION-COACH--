import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [presentations, explanations, vivaSessions, refinedAnswers] = await Promise.all([
    db.listPresentations(session.userId),
    db.listExplanations(session.userId),
    db.listVivaSessions(session.userId),
    db.listRefinedAnswers(session.userId),
  ]);

  return NextResponse.json({
    presentations,
    explanations,
    vivaSessions,
    refinedAnswers,
  });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const id = url.searchParams.get("id");
  if (!type || !id) {
    return NextResponse.json({ error: "Missing type or id." }, { status: 400 });
  }

  let ok = false;
  if (type === "presentation") ok = await db.deletePresentation(session.userId, id);
  else if (type === "explanation") ok = await db.deleteExplanation(session.userId, id);
  else if (type === "viva") ok = await db.deleteVivaSession(session.userId, id);
  else if (type === "refined") ok = await db.deleteRefinedAnswer(session.userId, id);
  else return NextResponse.json({ error: "Invalid item type." }, { status: 400 });

  return NextResponse.json({ ok });
}
