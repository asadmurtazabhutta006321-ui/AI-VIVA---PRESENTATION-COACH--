import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import type { DashboardStats } from "@/types";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [presentations, explanations, vivaSessions, refinedAnswers, questionSets] =
    await Promise.all([
      db.listPresentations(session.userId),
      db.listExplanations(session.userId),
      db.listVivaSessions(session.userId),
      db.listRefinedAnswers(session.userId),
      db.listQuestionSets(session.userId),
    ]);

  const answeredQuestions = vivaSessions.flatMap((v) =>
    v.questions.filter((q) => typeof q.score === "number")
  );
  const averageVivaScore =
    answeredQuestions.length > 0
      ? Math.round(
          (answeredQuestions.reduce((acc, q) => acc + (q.score || 0), 0) /
            answeredQuestions.length) *
            10
        ) / 10
      : 0;

  const recentActivity: DashboardStats["recentActivity"] = [
    ...presentations.slice(0, 3).map((p) => ({
      id: p.id,
      type: "presentation" as const,
      title: p.title,
      subtitle: `Uploaded ${p.fileType.toUpperCase()} (${p.sections.length} sections)`,
      href: `/explainer?presentationId=${p.id}`,
      createdAt: p.createdAt,
    })),
    ...vivaSessions.slice(0, 4).map((v) => ({
      id: v.id,
      type: "viva" as const,
      title: v.topic,
      subtitle: `Viva · ${v.difficulty} · ${v.status === "completed" ? "Completed" : "In Progress"}`,
      score: v.averageScore > 0 ? v.averageScore : undefined,
      href: `/viva?sessionId=${v.id}`,
      createdAt: v.createdAt,
    })),
    ...explanations.slice(0, 3).map((e) => ({
      id: e.id,
      type: "explanation" as const,
      title: e.topicName,
      subtitle: `Explained in ${e.language === "roman-urdu" ? "Roman Urdu" : "English"}`,
      href: `/explainer?explanationId=${e.id}`,
      createdAt: e.createdAt,
    })),
    ...refinedAnswers.slice(0, 2).map((r) => ({
      id: r.id,
      type: "refiner" as const,
      title: r.questionContext || "30-Second Pitch Refined",
      subtitle: "Answer Refiner",
      href: "/history",
      createdAt: r.createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 7);

  const progressSeries = [...vivaSessions]
    .filter((v) => v.averageScore > 0)
    .reverse()
    .slice(-10)
    .map((v, i) => ({
      label: `S${i + 1}`,
      score: v.averageScore,
      questions: v.questions.filter((q) => typeof q.score === "number").length,
    }));

  const stats: DashboardStats = {
    totalPresentations: presentations.length,
    totalVivaSessions: vivaSessions.length,
    completedVivaSessions: vivaSessions.filter((v) => v.status === "completed").length,
    averageVivaScore,
    questionsPracticed: answeredQuestions.length,
    totalExplanations: explanations.length,
    totalRefinedAnswers: refinedAnswers.length,
    totalQuestionSets: questionSets.length,
    recentActivity,
    progressSeries,
  };

  return NextResponse.json(stats);
}
