import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { refineStudentAnswer } from "@/lib/ai/service";
import { safeId } from "@/lib/utils";
import type { RefinedAnswer } from "@/types";

const Schema = z.object({
  originalAnswer: z.string().trim().min(8).max(4000),
  questionContext: z.string().trim().max(400).optional(),
  presentationId: z.string().optional(),
  action: z
    .enum(["default", "professional", "shorter", "easier", "confident", "example"])
    .default("default"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`ai:${session.userId}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Please retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid answer input." },
        { status: 400 }
      );
    }

    let sourceMaterial = "";
    if (parsed.data.presentationId) {
      const pres = await db.getPresentation(session.userId, parsed.data.presentationId);
      if (pres) sourceMaterial = pres.extractedText;
    }

    const result = await refineStudentAnswer({
      originalAnswer: parsed.data.originalAnswer,
      questionContext: parsed.data.questionContext,
      sourceMaterial: sourceMaterial || undefined,
      action: parsed.data.action,
    });

    const refined: RefinedAnswer = {
      id: safeId("ref"),
      userId: session.userId,
      presentationId: parsed.data.presentationId,
      questionContext: parsed.data.questionContext,
      originalAnswer: parsed.data.originalAnswer,
      action: parsed.data.action,
      professionalEnglish: result.professionalEnglish,
      simpleRomanUrdu: result.simpleRomanUrdu,
      thirtySecondPitch: result.thirtySecondPitch,
      detailedAnswer: result.detailedAnswer,
      importantKeywords: result.importantKeywords,
      externalFactNote: result.externalFactNote || undefined,
      provider: result.provider,
      isDemo: result.isDemo,
      createdAt: new Date().toISOString(),
    };

    await db.createRefinedAnswer(refined);
    return NextResponse.json({ refined }, { status: 201 });
  } catch (err) {
    console.error("Refine error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to refine answer." },
      { status: 500 }
    );
  }
}
