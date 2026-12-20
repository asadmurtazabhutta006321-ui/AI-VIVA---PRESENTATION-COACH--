import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { evaluateVivaAnswer } from "@/lib/ai/service";
import type { VivaSession, VivaSummary } from "@/types";

const Schema = z.object({
  questionIndex: z.number().int().min(0),
  answer: z.string().trim().min(5).max(4000),
});

function buildSummary(session: VivaSession): VivaSummary {
  const scored = session.questions.filter((q) => typeof q.score === "number");
  const totalScore = Math.round(scored.reduce((a, q) => a + (q.score || 0), 0) * 10) / 10;
  const maxScore = session.questionCount * 10;
  const averageScore =
    scored.length > 0 ? Math.round((totalScore / scored.length) * 10) / 10 : 0;

  const sorted = [...scored].sort((a, b) => (b.score || 0) - (a.score || 0));
  const strongestAnswers = sorted.slice(0, 2).map((q) => ({
    index: q.index,
    question: q.question,
    score: q.score || 0,
  }));
  const weakestAnswers = [...sorted]
    .reverse()
    .slice(0, 2)
    .map((q) => ({
      index: q.index,
      question: q.question,
      score: q.score || 0,
    }));

  const missingConcepts = Array.from(
    new Set(scored.flatMap((q) => q.missingConcepts || []))
  ).slice(0, 6);

  const improvementRecommendations = Array.from(
    new Set(scored.flatMap((q) => q.improvementSuggestions || []))
  ).slice(0, 5);

  const topicsToRevise = Array.from(
    new Set(
      scored
        .filter((q) => (q.score || 0) < 7)
        .map((q) => q.topic)
    )
  );

  return {
    totalScore,
    maxScore,
    averageScore,
    strongestAnswers,
    weakestAnswers,
    missingConcepts: missingConcepts.length
      ? missingConcepts
      : ["Great coverage across all questions."],
    improvementRecommendations: improvementRecommendations.length
      ? improvementRecommendations
      : ["Challenge yourself with Hard or Expert difficulty next."],
    topicsToRevise: topicsToRevise.length ? topicsToRevise : ["None flagged — solid command!"],
  };
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const viva = await db.getVivaSession(session.userId, id);
    if (!viva) return NextResponse.json({ error: "Viva session not found." }, { status: 404 });

    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please submit a valid answer." }, { status: 400 });
    }

    const qIdx = parsed.data.questionIndex;
    const targetQ = viva.questions[qIdx];
    if (!targetQ) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    let contextText = "";
    if (viva.presentationId) {
      const pres = await db.getPresentation(session.userId, viva.presentationId);
      if (pres) contextText = pres.extractedText;
    }

    const evaluation = await evaluateVivaAnswer({
      question: targetQ.question,
      answer: parsed.data.answer,
      contextText: contextText || undefined,
      language: viva.language,
    });

    viva.questions[qIdx] = {
      ...targetQ,
      userAnswer: parsed.data.answer,
      score: evaluation.score,
      criteria: evaluation.criteria,
      feedback: evaluation.feedback,
      missingConcepts: evaluation.missingConcepts,
      improvementSuggestions: evaluation.improvementSuggestions,
      modelAnswer: evaluation.modelAnswer,
      answeredAt: new Date().toISOString(),
    };

    const answeredList = viva.questions.filter((q) => typeof q.score === "number");
    viva.averageScore =
      answeredList.length > 0
        ? Math.round(
            (answeredList.reduce((acc, q) => acc + (q.score || 0), 0) / answeredList.length) * 10
          ) / 10
        : 0;

    if (answeredList.length >= viva.questionCount) {
      viva.status = "completed";
      viva.currentIndex = viva.questionCount - 1;
      viva.summary = buildSummary(viva);
    } else {
      const nextUnanswered = viva.questions.findIndex((q) => typeof q.score !== "number");
      viva.currentIndex = nextUnanswered === -1 ? viva.questionCount - 1 : nextUnanswered;
    }

    const updated = await db.updateVivaSession(session.userId, viva);
    return NextResponse.json({ session: updated, evaluation });
  } catch (err) {
    console.error("Viva answer error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to evaluate answer." },
      { status: 500 }
    );
  }
}
