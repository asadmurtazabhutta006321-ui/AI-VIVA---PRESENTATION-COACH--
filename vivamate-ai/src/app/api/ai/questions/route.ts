import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateQuestionBank } from "@/lib/ai/service";
import { safeId } from "@/lib/utils";
import type { QuestionSet } from "@/types";

const Schema = z.object({
  topic: z.string().trim().min(2).max(200),
  presentationId: z.string().optional(),
  language: z.enum(["en", "roman-urdu"]).default("en"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`ai:${session.userId}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid topic." }, { status: 400 });
    }

    let contextText = "";
    if (parsed.data.presentationId) {
      const pres = await db.getPresentation(session.userId, parsed.data.presentationId);
      if (pres) contextText = pres.extractedText;
    }

    const result = await generateQuestionBank({
      topic: parsed.data.topic,
      contextText,
      language: parsed.data.language,
    });

    const questionSet: QuestionSet = {
      id: safeId("qset"),
      userId: session.userId,
      presentationId: parsed.data.presentationId,
      topic: parsed.data.topic,
      language: parsed.data.language,
      questions: result.questions,
      provider: result.provider,
      isDemo: result.isDemo,
      createdAt: new Date().toISOString(),
    };

    await db.createQuestionSet(questionSet);
    return NextResponse.json({ questionSet }, { status: 201 });
  } catch (err) {
    console.error("Question bank error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate questions." },
      { status: 500 }
    );
  }
}
