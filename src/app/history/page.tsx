"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  ExternalLink,
  FileText,
  History,
  Mic,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageLoader, ScorePill } from "@/components/ui/common";
import { useToast } from "@/components/providers/toast-provider";
import { formatDate, truncate } from "@/lib/utils";
import type {
  Presentation,
  RefinedAnswer,
  TopicExplanation,
  VivaSession,
} from "@/types";

type TabKey = "presentations" | "explanations" | "viva" | "refined" | "reports";

interface HistoryPayload {
  presentations: Presentation[];
  explanations: TopicExplanation[];
  vivaSessions: VivaSession[];
  refinedAnswers: RefinedAnswer[];
}

export default function HistoryPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<TabKey>("viva");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deleteItem = async (type: string, id: string) => {
    const res = await fetch(`/api/history?type=${type}&id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Item deleted.", "info");
      await load();
    } else {
      toast("Could not delete item.", "error");
    }
  };

  const q = search.trim().toLowerCase();

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }>; count: number }[] = [
    { key: "presentations", label: "Presentations", icon: FileText, count: data?.presentations.length || 0 },
    { key: "explanations", label: "Explanations", icon: BookOpen, count: data?.explanations.length || 0 },
    { key: "viva", label: "Viva Sessions", icon: Mic, count: data?.vivaSessions.length || 0 },
    { key: "refined", label: "Improved Answers", icon: Sparkles, count: data?.refinedAnswers.length || 0 },
    {
      key: "reports",
      label: "Performance Reports",
      icon: Award,
      count: data?.vivaSessions.filter((v) => v.status === "completed").length || 0,
    },
  ];

  return (
    <AppShell
      title="Study History"
      subtitle="Search, reopen, continue, or remove your saved study sessions."
    >
      <div className="space-y-5">
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "brand-gradient text-white shadow"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                  <span className="ml-0.5 rounded-full bg-black/20 px-1.5 py-0.2 text-[10px]">
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved items..."
              className="vm-input py-2 pl-9 pr-3 text-xs"
            />
          </div>
        </div>

        {loading || !data ? (
          <PageLoader label="Loading your study history..." />
        ) : (
          <>
            {tab === "presentations" && (
              data.presentations.filter((p) => p.title.toLowerCase().includes(q)).length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No matching presentations"
                  description="Upload a presentation to see it archived here."
                  actionLabel="Upload Slides"
                  actionHref="/upload"
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.presentations
                    .filter((p) => p.title.toLowerCase().includes(q))
                    .map((p) => (
                      <div key={p.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                              {p.title}
                            </h3>
                            <p className="text-xs text-[var(--text-muted)]">
                              {p.fileType.toUpperCase()} · {p.sections.length} sections · {formatDate(p.createdAt)}
                            </p>
                          </div>
                          <button
                            onClick={() => deleteItem("presentation", p.id)}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {truncate(p.extractedText, 140)}
                        </p>
                        <div className="flex gap-2">
                          <Link
                            href={`/explainer?presentationId=${p.id}`}
                            className="btn-primary rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                          >
                            Explain
                          </Link>
                          <Link
                            href={`/viva?presentationId=${p.id}`}
                            className="btn-secondary rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                          >
                            Start Viva
                          </Link>
                        </div>
                      </div>
                    ))}
                </div>
              )
            )}

            {tab === "explanations" && (
              data.explanations.filter(
                (e) =>
                  e.topicName.toLowerCase().includes(q) ||
                  e.presentationTitle.toLowerCase().includes(q)
              ).length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No saved explanations"
                  description="Use the AI Presentation Explainer to generate Roman Urdu or English notes."
                  actionLabel="Open Explainer"
                  actionHref="/explainer"
                />
              ) : (
                <div className="space-y-3">
                  {data.explanations
                    .filter(
                      (e) =>
                        e.topicName.toLowerCase().includes(q) ||
                        e.presentationTitle.toLowerCase().includes(q)
                    )
                    .map((e) => (
                      <div key={e.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                            {e.topicName}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            {e.presentationTitle} · {e.language === "roman-urdu" ? "Roman Urdu" : "English"} ·{" "}
                            {formatDate(e.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/explainer?explanationId=${e.id}`}
                            className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                          >
                            Reopen <ExternalLink className="h-3 w-3" />
                          </Link>
                          <button
                            onClick={() => deleteItem("explanation", e.id)}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )
            )}

            {(tab === "viva" || tab === "reports") && (() => {
              const items = data.vivaSessions.filter(
                (v) =>
                  (tab === "reports" ? v.status === "completed" : true) &&
                  v.topic.toLowerCase().includes(q)
              );
              if (items.length === 0) {
                return (
                  <EmptyState
                    icon={History}
                    title={tab === "reports" ? "No completed performance reports" : "No viva sessions yet"}
                    description="Start a mock AI viva session to save Q&A history and performance reports."
                    actionLabel="Start AI Viva"
                    actionHref="/viva"
                  />
                );
              }
              return (
                <div className="space-y-3">
                  {items.map((v) => (
                    <div key={v.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                            {v.topic}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              v.status === "completed"
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-amber-500/15 text-amber-400"
                            }`}
                          >
                            {v.status === "completed" ? "Completed" : "In Progress"}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          {v.difficulty} · {v.questionCount} questions · {formatDate(v.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {v.averageScore > 0 && <ScorePill score={v.averageScore} />}
                        <Link
                          href={`/viva?sessionId=${v.id}`}
                          className="btn-secondary rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                        >
                          {v.status === "completed" ? "View Report" : "Continue"}
                        </Link>
                        <button
                          onClick={() => deleteItem("viva", v.id)}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {tab === "refined" && (
              data.refinedAnswers.filter((r) =>
                (r.originalAnswer + " " + (r.questionContext || "")).toLowerCase().includes(q)
              ).length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No refined answers saved"
                  description="Use the Answer Refiner to turn rough drafts into crisp 30-second pitches."
                  actionLabel="Open Refiner"
                  actionHref="/refiner"
                />
              ) : (
                <div className="space-y-3">
                  {data.refinedAnswers
                    .filter((r) =>
                      (r.originalAnswer + " " + (r.questionContext || "")).toLowerCase().includes(q)
                    )
                    .map((r) => (
                      <div key={r.id} className="glass-card rounded-2xl p-4 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#39D9FF]">
                              {r.questionContext || "Refined Speaking Answer"}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">{formatDate(r.createdAt)}</p>
                          </div>
                          <button
                            onClick={() => deleteItem("refined", r.id)}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                          {r.thirtySecondPitch}
                        </p>
                      </div>
                    ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
