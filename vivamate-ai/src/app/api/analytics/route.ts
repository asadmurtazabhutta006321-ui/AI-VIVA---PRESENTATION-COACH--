import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vivaSessions = await db.listVivaSessions(session.userId);
  const answered = vivaSessions.flatMap((v) =>
    v.questions
      .filter((q) => typeof q.score === "number")
      .map((q) => ({ ...q, sessionTopic: v.topic, sessionDate: q.answeredAt || v.updatedAt }))
  );

  if (answered.length === 0) {
    return NextResponse.json({ hasData: false });
  }

  const overallAverage =
    Math.round((answered.reduce((acc, q) => acc + (q.score || 0), 0) / answered.length) * 10) / 10;

  // Score trends per session
  const scoredSessions = [...vivaSessions].filter((v) => v.averageScore > 0).reverse();
  const scoreTrends = scoredSessions.map((v, i) => ({
    label: `S${i + 1}`,
    score: v.averageScore,
    topic: v.topic,
  }));

  const improvementDelta =
    scoredSessions.length >= 2
      ? Math.round(
          (scoredSessions[scoredSessions.length - 1].averageScore - scoredSessions[0].averageScore) * 10
        ) / 10
      : 0;

  // Weekly activity (last 7 days)
  const weeklyActivity: { day: string; questions: number }[] = [];
  for (let d = 6; d >= 0; d--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - d);
    const key = dt.toISOString().slice(0, 10);
    const dayLabel = dt.toLocaleDateString("en-US", { weekday: "short" });
    const count = answered.filter((q) => (q.sessionDate || "").slice(0, 10) === key).length;
    weeklyActivity.push({ day: dayLabel, questions: count });
  }

  // Topic-wise performance
  const topicMap = new Map<string, { sum: number; count: number }>();
  for (const q of answered) {
    const key = q.sessionTopic || q.topic;
    const prev = topicMap.get(key) || { sum: 0, count: 0 };
    topicMap.set(key, { sum: prev.sum + (q.score || 0), count: prev.count + 1 });
  }
  const topicPerformance = [...topicMap.entries()]
    .map(([topic, val]) => ({
      topic,
      avgScore: Math.round((val.sum / val.count) * 10) / 10,
      count: val.count,
    }))
    .sort((a, b) => b.avgScore - a.avgScore);

  // Criteria averages
  const criteriaTotals = {
    conceptUnderstanding: 0,
    technicalAccuracy: 0,
    completeness: 0,
    clarity: 0,
    relevantExamples: 0,
  };
  let cCount = 0;
  for (const q of answered) {
    if (q.criteria) {
      criteriaTotals.conceptUnderstanding += q.criteria.conceptUnderstanding;
      criteriaTotals.technicalAccuracy += q.criteria.technicalAccuracy;
      criteriaTotals.completeness += q.criteria.completeness;
      criteriaTotals.clarity += q.criteria.clarity;
      criteriaTotals.relevantExamples += q.criteria.relevantExamples;
      cCount += 1;
    }
  }
  const criteriaAverages =
    cCount > 0
      ? [
          { name: "Concept Understanding", score: Math.round((criteriaTotals.conceptUnderstanding / cCount) * 10) / 10 },
          { name: "Technical Accuracy", score: Math.round((criteriaTotals.technicalAccuracy / cCount) * 10) / 10 },
          { name: "Completeness", score: Math.round((criteriaTotals.completeness / cCount) * 10) / 10 },
          { name: "Clarity", score: Math.round((criteriaTotals.clarity / cCount) * 10) / 10 },
          { name: "Relevant Examples", score: Math.round((criteriaTotals.relevantExamples / cCount) * 10) / 10 },
        ]
      : [];

  const sortedCriteria = [...criteriaAverages].sort((a, b) => b.score - a.score);
  const strengths = [
    ...topicPerformance.filter((t) => t.avgScore >= 7).slice(0, 2).map((t) => `${t.topic} (${t.avgScore}/10)`),
    ...(sortedCriteria[0] ? [`Strong ${sortedCriteria[0].name} (${sortedCriteria[0].score}/10)`] : []),
  ];
  const weaknesses = [
    ...topicPerformance.filter((t) => t.avgScore < 7).slice(-2).map((t) => `Revise: ${t.topic} (${t.avgScore}/10)`),
    ...(sortedCriteria.length > 0
      ? [`Boost ${sortedCriteria[sortedCriteria.length - 1].name} (${sortedCriteria[sortedCriteria.length - 1].score}/10)`]
      : []),
  ];

  return NextResponse.json({
    hasData: true,
    overallAverage,
    totalAnswered: answered.length,
    improvementDelta,
    scoreTrends,
    weeklyActivity,
    topicPerformance,
    criteriaAverages,
    strengths: strengths.length ? strengths : ["Keep practicing to unlock clear strengths!"],
    weaknesses: weaknesses.length ? weaknesses : ["No weak spots flagged yet — try Hard difficulty!"],
  });
}
