import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateVivaQuestions } from "@/lib/ai/service";
import { safeId } from "@/lib/utils";
import type { VivaSession } from "@/types";

const Schema = z.object({
  presentationId: z.string().optional(),
  topic: z.string().trim().min(2).max(200),
  difficulty: z.enum(["Easy", "Medium", "Hard", "Expert"]),
  questionCount: z.number().int().refine((n) => [5, 10, 15, 20].includes(n)),
  language: z.enum(["en", "roman-urdu"]),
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
      return NextResponse.json({ error: "Invalid viva configuration." }, { status: 400 });
    }

    let contextText = "";
    if (parsed.data.presentationId) {
      const pres = await db.getPresentation(session.userId, parsed.data.presentationId);
      if (pres) contextText = pres.extractedText;
    }

    const generated = await generateVivaQuestions({
      topic: parsed.data.topic,
      contextText,
      difficulty: parsed.data.difficulty,
      count: parsed.data.questionCount,
      language: parsed.data.language,
    });

    const now = new Date().toISOString();
    const vivaSession: VivaSession = {
      id: safeId("viva"),
      userId: session.userId,
      presentationId: parsed.data.presentationId,
      topic: parsed.data.topic,
      difficulty: parsed.data.difficulty,
      questionCount: generated.questions.length,
      language: parsed.data.language,
      status: "in-progress",
      currentIndex: 0,
      questions: generated.questions,
      averageScore: 0,
      provider: generated.provider,
      isDemo: generated.isDemo,
      createdAt: now,
      updatedAt: now,
    };

    await db.createVivaSession(vivaSession);
    return NextResponse.json({ session: vivaSession }, { status: 201 });
  } catch (err) {
    console.error("Viva start error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not start viva session." },
      { status: 500 }
    );
  }
}
