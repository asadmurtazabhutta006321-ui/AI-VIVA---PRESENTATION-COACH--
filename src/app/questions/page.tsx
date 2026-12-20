"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Loader2,
  MessageSquareQuote,
  Send,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageLoader, ScorePill } from "@/components/ui/common";
import { DemoBadge } from "@/components/ui/status-banner";
import { useToast } from "@/components/providers/toast-provider";
import type { Language, Presentation, QuestionCategory, QuestionSet } from "@/types";

const CATEGORY_COLORS: Record<QuestionCategory, string> = {
  Basic: "bg-emerald-500/15 text-emerald-400 border-emerald-400/25",
  Conceptual: "bg-[#39D9FF]/15 text-[#39D9FF] border-[#39D9FF]/25",
  Technical: "bg-[#7957FF]/20 text-[#B9A7FF] border-[#7957FF]/30",
  "Tricky Teacher": "bg-amber-500/15 text-amber-400 border-amber-400/25",
  "Critical Thinking": "bg-rose-500/15 text-rose-400 border-rose-400/25",
  "Real-World Application": "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
};

function QuestionsContent() {
  const params = useSearchParams();
  const initialDocId = params.get("presentationId") || "";
  const { toast } = useToast();

  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [presentationId, setPresentationId] = useState(initialDocId);
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  const [generating, setGenerating] = useState(false);
  const [qSet, setQSet] = useState<QuestionSet | null>(null);
  const [filterCat, setFilterCat] = useState<string>("All");
  const [openModel, setOpenModel] = useState<Record<string, boolean>>({});
  const [practiceOpen, setPracticeOpen] = useState<Record<string, boolean>>({});
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/presentations", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const list: Presentation[] = d.presentations || [];
        setPresentations(list);
        if (initialDocId) {
          const found = list.find((p) => p.id === initialDocId);
          if (found) setTopic(found.title);
        }
      })
      .catch(() => {});
  }, [initialDocId]);

  const generate = async () => {
    const finalTopic =
      topic.trim() || presentations.find((p) => p.id === presentationId)?.title || "";
    if (!finalTopic) {
      setError("Please select a presentation or enter a topic.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presentationId: presentationId || undefined,
          topic: finalTopic,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate questions.");
        return;
      }
      setQSet(data.questionSet);
      setOpenModel({});
      setPracticeOpen({});
      toast("Question bank generated & saved!", "success");
    } catch {
      setError("Network error while generating questions.");
    } finally {
      setGenerating(false);
    }
  };

  const practiceQuestion = async (qId: string, qText: string, expectedPoints: string[]) => {
    const userAns = (draftAnswers[qId] || "").trim();
    if (userAns.length < 5) {
      toast("Write a short answer before checking.", "info");
      return;
    }
    setGradingId(qId);
    try {
      const res = await fetch("/api/ai/evaluate-single", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionSetId: qSet?.id,
          questionId: qId,
          question: qText,
          answer: userAns,
          expectedPoints,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not evaluate.", "error");
        return;
      }
      setQSet((prev) =>
        prev
          ? {
              ...prev,
              questions: prev.questions.map((q) =>
                q.id === qId
                  ? {
                      ...q,
                      practiceScore: data.evaluation.score,
                      practiceFeedback: data.evaluation.feedback,
                    }
                  : q
              ),
            }
          : prev
      );
      toast(`Scored ${data.evaluation.score.toFixed(1)}/10`, "success");
    } finally {
      setGradingId(null);
    }
  };

  const filteredQuestions =
    qSet?.questions.filter((q) => filterCat === "All" || q.category === filterCat) || [];

  return (
    <AppShell
      title="AI Question Bank Generator"
      subtitle="Generate Basic, Conceptual, Technical, Tricky Teacher, Critical Thinking & Real-World questions."
    >
      <div className="space-y-6">
        <div className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="grid gap-4 md:grid-cols-12 items-end">
            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Presentation (optional)
              </label>
              <select
                value={presentationId}
                onChange={(e) => {
                  setPresentationId(e.target.value);
                  const found = presentations.find((p) => p.id === e.target.value);
                  if (found) setTopic(found.title);
                }}
                className="vm-input px-3.5 py-2.5 text-sm"
              >
                <option value="" className="bg-[#131936] text-white">Custom topic</option>
                {presentations.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#131936] text-white">
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Topic Name
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Computer Networks — TCP/IP"
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="vm-input px-3 py-2.5 text-sm"
              >
                <option value="en" className="bg-[#131936] text-white">English</option>
                <option value="roman-urdu" className="bg-[#131936] text-white">Roman Urdu</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                onClick={generate}
                disabled={generating}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold cursor-pointer"
              >
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Generate
              </button>
            </div>
          </div>

          {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
        </div>

        {generating ? (
          <PageLoader label="Crafting examiner-level questions across all 6 categories..." />
        ) : !qSet ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="Generate your custom viva question bank"
            description="Enter a topic or pick an uploaded presentation to create structured questions with expected answer points, optional model answers, and individual practice grading."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {["All", "Basic", "Conceptual", "Technical", "Tricky Teacher", "Critical Thinking", "Real-World Application"].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCat(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                        filterCat === cat
                          ? "brand-gradient text-white"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
              <DemoBadge isDemo={qSet.isDemo} provider={qSet.provider} />
            </div>

            <div className="space-y-3">
              {filteredQuestions.map((q) => (
                <div key={q.id} className="glass-card rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CATEGORY_COLORS[q.category]}`}>
                        {q.category}
                      </span>
                      <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
                        {q.difficulty}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{q.topic}</span>
                    </div>
                    {typeof q.practiceScore === "number" && <ScorePill score={q.practiceScore} />}
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    {q.question}
                  </h3>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#39D9FF] mb-1">
                      Expected Answer Points
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {q.expectedPoints.map((pt, i) => (
                        <li key={i} className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
                          • {pt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() =>
                        setPracticeOpen((p) => ({ ...p, [q.id]: !p[q.id] }))
                      }
                      className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Practice Individually
                    </button>
                    <button
                      onClick={() => setOpenModel((m) => ({ ...m, [q.id]: !m[q.id] }))}
                      className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      {openModel[q.id] ? "Hide Model Answer" : "Show Model Answer"}
                      <ChevronDown className={`h-3.5 w-3.5 transition ${openModel[q.id] ? "rotate-180" : ""}`} />
                    </button>
                  </div>

                  {openModel[q.id] && (
                    <div className="rounded-2xl border border-[#7957FF]/25 bg-[#7957FF]/10 p-3.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                      {q.modelAnswer}
                    </div>
                  )}

                  {practiceOpen[q.id] && (
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3.5 space-y-2.5">
                      <textarea
                        rows={3}
                        value={draftAnswers[q.id] || ""}
                        onChange={(e) =>
                          setDraftAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Write your attempt to check your understanding..."
                        className="vm-input p-3 text-xs sm:text-sm"
                      />
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Graded out of 10 against expected points.
                        </span>
                        <button
                          onClick={() => practiceQuestion(q.id, q.question, q.expectedPoints)}
                          disabled={gradingId === q.id}
                          className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          {gradingId === q.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                          Evaluate
                        </button>
                      </div>
                      {q.practiceFeedback && (
                        <p className="text-xs text-emerald-400 pt-1">{q.practiceFeedback}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function QuestionsPage() {
  return (
    <Suspense fallback={<AppShell title="AI Question Bank"><PageLoader /></AppShell>}>
      <QuestionsContent />
    </Suspense>
  );
}
