import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateTopicExplanation } from "@/lib/ai/service";
import { safeId } from "@/lib/utils";
import type { TopicExplanation } from "@/types";

const Schema = z.object({
  presentationId: z.string().min(1),
  sectionIndex: z.number().int().min(0).default(0),
  language: z.enum(["en", "roman-urdu"]),
  mode: z.enum(["standard", "explain-again", "simplify"]).default("standard"),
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
      return NextResponse.json({ error: "Invalid explanation request." }, { status: 400 });
    }

    const pres = await db.getPresentation(session.userId, parsed.data.presentationId);
    if (!pres) {
      return NextResponse.json({ error: "Presentation not found." }, { status: 404 });
    }

    const sec = pres.sections[parsed.data.sectionIndex] || {
      index: 0,
      title: pres.title,
      content: pres.extractedText.slice(0, 5000),
    };

    const result = await generateTopicExplanation({
      topicTitle: sec.title,
      sectionContent: sec.content,
      language: parsed.data.language,
      mode: parsed.data.mode,
    });

    const explanation: TopicExplanation = {
      id: safeId("exp"),
      userId: session.userId,
      presentationId: pres.id,
      presentationTitle: pres.title,
      sectionIndex: sec.index,
      language: parsed.data.language,
      mode: parsed.data.mode,
      topicName: result.topicName,
      simpleDefinition: result.simpleDefinition,
      detailedExplanation: result.detailedExplanation,
      importantKeyPoints: result.importantKeyPoints,
      realLifeExample: result.realLifeExample,
      importantTerminology: result.importantTerminology,
      possibleTeacherQuestions: result.possibleTeacherQuestions,
      shortRevisionNotes: result.shortRevisionNotes,
      provider: result.provider,
      isDemo: result.isDemo,
      createdAt: new Date().toISOString(),
    };

    await db.createExplanation(explanation);
    return NextResponse.json({ explanation }, { status: 201 });
  } catch (err) {
    console.error("Explain error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate explanation." },
      { status: 500 }
    );
  }
}
