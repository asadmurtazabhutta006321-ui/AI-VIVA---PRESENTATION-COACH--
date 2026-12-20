import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { evaluateVivaAnswer } from "@/lib/ai/service";

const Schema = z.object({
  questionSetId: z.string().optional(),
  questionId: z.string().optional(),
  question: z.string().min(5),
  answer: z.string().trim().min(5).max(3000),
  expectedPoints: z.array(z.string()).optional(),
  language: z.enum(["en", "roman-urdu"]).default("en"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`ai:${session.userId}`, 30, 60_000);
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
      return NextResponse.json({ error: "Invalid evaluation input." }, { status: 400 });
    }

    const evaluation = await evaluateVivaAnswer({
      question: parsed.data.question,
      answer: parsed.data.answer,
      expectedPoints: parsed.data.expectedPoints,
      language: parsed.data.language,
    });

    if (parsed.data.questionSetId && parsed.data.questionId) {
      await db.updateQuestionSetPractice(
        session.userId,
        parsed.data.questionSetId,
        parsed.data.questionId,
        evaluation.score,
        evaluation.feedback
      );
    }

    return NextResponse.json({ evaluation });
  } catch (err) {
    console.error("Single eval error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to evaluate answer." },
      { status: 500 }
    );
  }
}
