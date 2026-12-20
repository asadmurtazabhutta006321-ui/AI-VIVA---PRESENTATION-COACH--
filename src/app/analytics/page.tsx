"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, BarChart3, TrendingDown, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageLoader, ScorePill } from "@/components/ui/common";

interface AnalyticsData {
  hasData: boolean;
  overallAverage: number;
  totalAnswered: number;
  improvementDelta: number;
  scoreTrends: { label: string; score: number; topic: string }[];
  weeklyActivity: { day: string; questions: number }[];
  topicPerformance: { topic: string; avgScore: number; count: number }[];
  criteriaAverages: { name: string; score: number }[];
  strengths: string[];
  weaknesses: string[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Performance Analytics"
      subtitle="Real metrics derived from your completed viva attempts and evaluations."
    >
      {loading ? (
        <PageLoader label="Analyzing your performance..." />
      ) : !data || !data.hasData ? (
        <EmptyState
          icon={BarChart3}
          title="Not enough practice data yet"
          description="Complete at least one AI Viva question to unlock score trends, topic breakdowns, weekly activity, and strengths vs weaknesses."
          actionLabel="Start AI Viva"
          actionHref="/viva"
        />
      ) : (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-card rounded-3xl p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Overall Viva Average</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="font-display text-3xl font-bold text-[var(--text-primary)]">
                  {data.overallAverage.toFixed(1)}/10
                </span>
                <ScorePill score={data.overallAverage} />
              </div>
            </div>
            <div className="glass-card rounded-3xl p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Evaluated Answers</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#39D9FF]">
                {data.totalAnswered}
              </p>
            </div>
            <div className="glass-card rounded-3xl p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Score Trend Delta</p>
              <p
                className={`mt-2 flex items-center gap-1.5 font-display text-3xl font-bold ${
                  data.improvementDelta >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {data.improvementDelta >= 0 ? (
                  <TrendingUp className="h-6 w-6" />
                ) : (
                  <TrendingDown className="h-6 w-6" />
                )}
                {data.improvementDelta >= 0 ? "+" : ""}
                {data.improvementDelta.toFixed(1)}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Viva Score Trends */}
            <div className="glass-card rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">
                Viva Score Trends
              </h2>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Improvement over successive sessions
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.scoreTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(185,167,255,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: "#8E96BC", fontSize: 11 }} />
                    <YAxis domain={[0, 10]} tick={{ fill: "#8E96BC", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#131936",
                        border: "1px solid rgba(185,167,255,0.25)",
                        borderRadius: "12px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#39D9FF"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#7957FF", stroke: "#39D9FF", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly Activity */}
            <div className="glass-card rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">
                Weekly Practice Activity
              </h2>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Questions answered per day (last 7 days)
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(185,167,255,0.12)" />
                    <XAxis dataKey="day" tick={{ fill: "#8E96BC", fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: "#8E96BC", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#131936",
                        border: "1px solid rgba(185,167,255,0.25)",
                        borderRadius: "12px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="questions" fill="#7957FF" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Topic-wise performance */}
            <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">
                Topic-Wise Performance
              </h2>
              <div className="space-y-4">
                {data.topicPerformance.map((t) => (
                  <div key={t.topic}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[var(--text-primary)] truncate pr-2">
                        {t.topic}
                      </span>
                      <span className="font-mono text-[#39D9FF] shrink-0">
                        {t.avgScore.toFixed(1)}/10 ({t.count} Qs)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full brand-gradient"
                        style={{ width: `${Math.min(100, t.avgScore * 10)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-card rounded-3xl p-5">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-400 mb-3">
                  <Award className="h-5 w-5" />
                  Strengths
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                  {data.strengths.map((s) => (
                    <li key={s} className="rounded-xl bg-emerald-500/10 border border-emerald-400/20 px-3 py-2 text-[var(--text-primary)]">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass-card rounded-3xl p-5">
                <h3 className="font-display text-base font-bold text-amber-400 mb-3">
                  Areas to Improve
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                  {data.weaknesses.map((w) => (
                    <li key={w} className="rounded-xl bg-amber-500/10 border border-amber-400/20 px-3 py-2 text-[var(--text-primary)]">
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
