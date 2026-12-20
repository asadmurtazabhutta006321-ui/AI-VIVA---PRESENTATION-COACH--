"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  FileText,
  History,
  MessageSquareQuote,
  Mic,
  Sparkles,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageLoader, ScorePill } from "@/components/ui/common";
import { useAuth } from "@/components/providers/auth-provider";
import { formatRelativeTime } from "@/lib/utils";
import type { DashboardStats } from "@/types";

const QUICK_ACTIONS = [
  {
    href: "/upload",
    title: "Upload Presentation",
    desc: "PDF, DOCX, TXT or paste",
    icon: Upload,
    accent: "from-[#7957FF] to-[#5B6DFF]",
  },
  {
    href: "/explainer",
    title: "Explain My Slides",
    desc: "English & Roman Urdu",
    icon: BookOpen,
    accent: "from-[#39D9FF] to-[#0EA5E9]",
  },
  {
    href: "/viva",
    title: "Start AI Viva",
    desc: "Scored Q&A simulator",
    icon: Mic,
    accent: "from-[#9174FF] to-[#7957FF]",
  },
  {
    href: "/refiner",
    title: "Improve My Answer",
    desc: "30-second pitch coach",
    icon: Sparkles,
    accent: "from-[#39D9FF] to-[#7957FF]",
  },
  {
    href: "/history",
    title: "View My History",
    desc: "Reopen saved sessions",
    icon: History,
    accent: "from-[#B9A7FF] to-[#7957FF]",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load dashboard metrics.");
        return res.json();
      })
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0] || "Student";

  return (
    <AppShell
      title={`Welcome back, ${firstName}`}
      subtitle="Track your uploaded presentations, viva scores, and exam readiness."
      headerRight={
        <Link
          href="/viva"
          className="btn-primary hidden sm:inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Mic className="h-3.5 w-3.5" />
          Start AI Viva
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading your study dashboard..." />
      ) : error ? (
        <div className="glass-card rounded-3xl p-6 text-sm text-rose-400">{error}</div>
      ) : stats ? (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Presentations Uploaded",
                value: stats.totalPresentations,
                sub: `${stats.totalExplanations} explanations saved`,
                icon: FileText,
                color: "text-[#39D9FF]",
                bg: "bg-[#39D9FF]/12",
              },
              {
                label: "Total Viva Sessions",
                value: stats.totalVivaSessions,
                sub: `${stats.completedVivaSessions} completed`,
                icon: Mic,
                color: "text-[#B9A7FF]",
                bg: "bg-[#7957FF]/15",
              },
              {
                label: "Average Viva Score",
                value: stats.averageVivaScore > 0 ? `${stats.averageVivaScore.toFixed(1)}/10` : "—",
                sub: "From evaluated answers",
                icon: Award,
                color: "text-emerald-400",
                bg: "bg-emerald-500/12",
              },
              {
                label: "Questions Practiced",
                value: stats.questionsPracticed,
                sub: `${stats.totalRefinedAnswers} answers refined`,
                icon: MessageSquareQuote,
                color: "text-amber-400",
                bg: "bg-amber-500/12",
              },
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-card glass-card-hover rounded-3xl p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">{kpi.label}</p>
                      <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{kpi.sub}</p>
                    </div>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.bg}`}>
                      <Icon className={`h-5 w-5 ${kpi.color}`} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Quick Actions
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="glass-card glass-card-hover group rounded-2xl p-4 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${action.accent} text-white shadow-md`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition group-hover:text-[#39D9FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {action.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{action.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Chart & Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Learning Progress
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Actual viva session average scores over time
                  </p>
                </div>
                <Link
                  href="/analytics"
                  className="text-xs font-semibold text-[#39D9FF] hover:underline"
                >
                  Full Analytics →
                </Link>
              </div>

              {stats.progressSeries.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-center">
                  <Mic className="h-8 w-8 text-[var(--text-muted)] mb-2" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    No viva scores yet
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)] max-w-xs">
                    Complete your first AI Viva session to see real score trend charts here.
                  </p>
                  <Link
                    href="/viva"
                    className="btn-primary mt-4 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Start First Viva
                  </Link>
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.progressSeries}>
                      <defs>
                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7957FF" stopOpacity={0.55} />
                          <stop offset="95%" stopColor="#39D9FF" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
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
                      <Area
                        type="monotone"
                        dataKey="score"
                        name="Avg Score (/10)"
                        stroke="#39D9FF"
                        strokeWidth={2.5}
                        fill="url(#scoreGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Recent Activity
                </h2>
                <Link href="/history" className="text-xs font-semibold text-[#B9A7FF] hover:text-[#39D9FF]">
                  View All
                </Link>
              </div>

              {stats.recentActivity.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <EmptyState
                    icon={Sparkles}
                    title="Your workspace is fresh"
                    description="Upload a presentation or try the Answer Refiner to populate your activity timeline."
                    actionLabel="Upload Presentation"
                    actionHref="/upload"
                  />
                </div>
              ) : (
                <div className="space-y-2.5 flex-1">
                  {stats.recentActivity.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 hover:border-[var(--border-glow)] transition"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {item.subtitle} · {formatRelativeTime(item.createdAt)}
                        </p>
                      </div>
                      {typeof item.score === "number" && item.score > 0 ? (
                        <ScorePill score={item.score} />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
