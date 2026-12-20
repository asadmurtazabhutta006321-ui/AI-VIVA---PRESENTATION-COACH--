"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageLoader, ScorePill } from "@/components/ui/common";
import { DemoBadge } from "@/components/ui/status-banner";
import { useToast } from "@/components/providers/toast-provider";
import type { Difficulty, Language, Presentation, VivaSession } from "@/types";

const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard", "Expert"];
const COUNTS = [5, 10, 15, 20];

function VivaContent() {
  const params = useSearchParams();
  const initialDocId = params.get("presentationId") || "";
  const initialSessionId = params.get("sessionId") || "";
  const { toast } = useToast();

  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [selectedDocId, setSelectedDocId] = useState(initialDocId);
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [language, setLanguage] = useState<Language>("en");

  const [session, setSession] = useState<VivaSession | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(Boolean(initialSessionId));
  const [starting, setStarting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [justEvaluatedIndex, setJustEvaluatedIndex] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/presentations", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPresentations(d.presentations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!initialSessionId) return;
    setLoading(true);
    fetch(`/api/viva/${initialSessionId}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Session not found");
        return r.json();
      })
      .then((d) => setSession(d.session))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [initialSessionId]);

  const startSession = async () => {
    const topic =
      customTopic.trim() || presentations.find((p) => p.id === selectedDocId)?.title || "";
    if (!topic) {
      setError("Please select a presentation or enter a viva topic.");
      return;
    }
    setError("");
    setStarting(true);
    setJustEvaluatedIndex(null);
    setAnswer("");
    try {
      const res = await fetch("/api/viva/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presentationId: selectedDocId || undefined,
          topic,
          difficulty,
          questionCount,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start viva session.");
        return;
      }
      setSession(data.session);
      toast("Viva examiner is ready. Good luck!", "success");
    } catch {
      setError("Network error starting viva session.");
    } finally {
      setStarting(false);
    }
  };

  const submitAnswer = async () => {
    if (!session) return;
    const currentQ = session.questions[session.currentIndex];
    if (!currentQ) return;
    if (answer.trim().length < 5) {
      setError("Please write a real attempt before submitting (at least 5 characters).");
      return;
    }
    setError("");
    setEvaluating(true);
    try {
      const res = await fetch(`/api/viva/${session.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionIndex: currentQ.index,
          answer: answer.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to evaluate answer.");
        return;
      }
      setSession(data.session);
      setJustEvaluatedIndex(currentQ.index);
      toast(`Scored ${data.evaluation.score.toFixed(1)}/10`, "info");
    } catch {
      setError("Network error evaluating answer.");
    } finally {
      setEvaluating(false);
    }
  };

  const nextQuestion = () => {
    setJustEvaluatedIndex(null);
    setAnswer("");
    setError("");
  };

  const resetToSetup = () => {
    setSession(null);
    setJustEvaluatedIndex(null);
    setAnswer("");
    setError("");
  };

  if (loading) {
    return (
      <AppShell title="AI Viva Simulator">
        <PageLoader label="Loading viva session..." />
      </AppShell>
    );
  }

  // Active question vs last evaluated question
  const viewQuestion =
    session && justEvaluatedIndex !== null
      ? session.questions[justEvaluatedIndex]
      : session
        ? session.questions[session.currentIndex]
        : null;

  const isCompletedView =
    session?.status === "completed" && justEvaluatedIndex === null;

  return (
    <AppShell
      title="AI Viva Simulator"
      subtitle="Strict yet supportive university examiner evaluating your answers out of 10."
      headerRight={
        session && (
          <button
            onClick={resetToSetup}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Viva
          </button>
        )
      }
    >
      {!session ? (
        <div className="mx-auto max-w-3xl">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl brand-gradient text-white shadow-lg shadow-[#7957FF]/30">
                <Mic className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Configure Your Mock Viva
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Answers stay hidden until you submit each attempt.
                </p>
              </div>
            </div>

            {presentations.length > 0 && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Select Uploaded Presentation <span className="font-normal text-[var(--text-muted)]">(recommended)</span>
                </label>
                <select
                  value={selectedDocId}
                  onChange={(e) => {
                    setSelectedDocId(e.target.value);
                    const found = presentations.find((p) => p.id === e.target.value);
                    if (found) setCustomTopic(found.title);
                  }}
                  className="vm-input px-4 py-3 text-sm"
                >
                  <option value="" className="bg-[#131936] text-white">
                    — Or use a custom topic below —
                  </option>
                  {presentations.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#131936] text-white">
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Viva Topic
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., Operating Systems Deadlocks, Database Normalization, FYP Architecture"
                className="vm-input px-4 py-3 text-sm"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Difficulty
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                        difficulty === d
                          ? "brand-gradient text-white shadow"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Questions
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {COUNTS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setQuestionCount(c)}
                      className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                        questionCount === c
                          ? "brand-gradient text-white shadow"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {c} Qs
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Language
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    onClick={() => setLanguage("en")}
                    className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                      language === "en"
                        ? "brand-gradient text-white shadow"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLanguage("roman-urdu")}
                    className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                      language === "roman-urdu"
                        ? "brand-gradient text-white shadow"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Roman Urdu
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
                {error}
              </div>
            )}

            <button
              onClick={startSession}
              disabled={starting}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm sm:text-base font-semibold cursor-pointer"
            >
              {starting ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Sparkles className="h-4.5 w-4.5" />}
              {starting ? "Preparing Examiner Questions..." : "Start Interactive Viva"}
            </button>
          </div>
        </div>
      ) : isCompletedView && session.summary ? (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-[var(--border-glow)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-400">
                    Viva Completed
                  </span>
                  <DemoBadge isDemo={session.isDemo} provider={session.provider} />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {session.topic}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {session.difficulty} · {session.questionCount} questions ·{" "}
                  {session.language === "roman-urdu" ? "Roman Urdu" : "English"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center rounded-2xl bg-[var(--bg-muted)] px-5 py-3">
                  <p className="text-[11px] text-[var(--text-muted)]">Total Score</p>
                  <p className="font-display text-2xl font-bold text-[#39D9FF]">
                    {session.summary.totalScore.toFixed(1)}/{session.summary.maxScore}
                  </p>
                </div>
                <div className="text-center rounded-2xl bg-emerald-500/12 border border-emerald-400/25 px-5 py-3">
                  <p className="text-[11px] text-emerald-300">Average</p>
                  <p className="font-display text-2xl font-bold text-emerald-400">
                    {session.summary.averageScore.toFixed(1)}/10
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="glass-card rounded-3xl p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-400 mb-3">
                <Award className="h-5 w-5" />
                Strongest Answers
              </h3>
              <div className="space-y-2.5">
                {session.summary.strongestAnswers.map((a) => (
                  <div key={a.index} className="rounded-xl bg-[var(--bg-muted)] p-3 flex items-start justify-between gap-3">
                    <p className="text-xs text-[var(--text-primary)] leading-snug">
                      <strong>Q{a.index + 1}:</strong> {a.question}
                    </p>
                    <ScorePill score={a.score} />
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-amber-400 mb-3">
                <AlertTriangle className="h-5 w-5" />
                Weakest Answers
              </h3>
              <div className="space-y-2.5">
                {session.summary.weakestAnswers.map((a) => (
                  <div key={a.index} className="rounded-xl bg-[var(--bg-muted)] p-3 flex items-start justify-between gap-3">
                    <p className="text-xs text-[var(--text-primary)] leading-snug">
                      <strong>Q{a.index + 1}:</strong> {a.question}
                    </p>
                    <ScorePill score={a.score} />
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)] mb-3">
                Missing Concepts
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                {session.summary.missingConcepts.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-3xl p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#39D9FF] mb-3">
                <Target className="h-4.5 w-4.5" />
                Topics to Revise & Recommendations
              </h3>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {session.summary.topicsToRevise.map((t) => (
                  <span key={t} className="rounded-full bg-[#7957FF]/18 px-3 py-1 text-xs font-medium text-[#B9A7FF]">
                    {t}
                  </span>
                ))}
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {session.summary.improvementRecommendations.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)] mb-3">
              Full Question-by-Question Review
            </h3>
            <div className="space-y-3">
              {session.questions.map((q) => (
                <div key={q.index} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Q{q.index + 1}. {q.question}
                    </p>
                    {typeof q.score === "number" && <ScorePill score={q.score} />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong>Your Answer:</strong> {q.userAnswer}
                  </p>
                  {q.feedback && (
                    <p className="text-xs text-[#39D9FF]">
                      <strong>Examiner Feedback:</strong> {q.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : viewQuestion ? (
        <div className="mx-auto max-w-4xl space-y-5">
          {/* Progress header */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#39D9FF]">
                  Question {viewQuestion.index + 1} / {session.questionCount}
                </span>
                <span className="rounded-full bg-[#7957FF]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#B9A7FF]">
                  {session.difficulty}
                </span>
                <DemoBadge isDemo={session.isDemo} provider={session.provider} />
              </div>
              <span className="text-xs text-[var(--text-muted)]">
                Avg so far: <strong className="text-[var(--text-primary)]">{session.averageScore.toFixed(1)}/10</strong>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
              <div
                className="h-full rounded-full brand-gradient transition-all duration-500"
                style={{
                  width: `${((session.questions.filter((q) => typeof q.score === "number").length) / session.questionCount) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Examiner Question Card */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 border border-[var(--border-glow)]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#39D9FF]">
              Examiner asks · {viewQuestion.topic}
            </p>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
              {viewQuestion.question}
            </h2>

            {justEvaluatedIndex === null ? (
              <div className="mt-5 space-y-3">
                <textarea
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={
                    session.language === "roman-urdu"
                      ? "Apna jawab yahan likhein (Roman Urdu ya English mein)..."
                      : "Type your answer as you would speak it to the examiner..."
                  }
                  className="vm-input p-4 text-sm leading-relaxed resize-y"
                />
                {error && (
                  <p className="text-xs font-medium text-rose-400">{error}</p>
                )}
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Tip: Mention definitions, reasoning, and a concrete example.
                  </p>
                  <button
                    onClick={submitAnswer}
                    disabled={evaluating}
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    {evaluating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {evaluating ? "Evaluating..." : "Submit Answer"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-[var(--bg-muted)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Your Answer
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-primary)]">{viewQuestion.userAnswer}</p>
                </div>

                {/* Rubric evaluation */}
                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-400">
                      <CheckCircle2 className="h-5 w-5" />
                      Examiner Evaluation
                    </span>
                    <span className="font-display text-2xl font-bold text-emerald-400">
                      {(viewQuestion.score ?? 0).toFixed(1)}/10
                    </span>
                  </div>

                  {viewQuestion.criteria && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      {[
                        { label: "Understanding", val: viewQuestion.criteria.conceptUnderstanding },
                        { label: "Accuracy", val: viewQuestion.criteria.technicalAccuracy },
                        { label: "Completeness", val: viewQuestion.criteria.completeness },
                        { label: "Clarity", val: viewQuestion.criteria.clarity },
                        { label: "Examples", val: viewQuestion.criteria.relevantExamples },
                      ].map((c) => (
                        <div key={c.label} className="rounded-xl bg-black/15 p-2.5">
                          <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                            <span>{c.label}</span>
                            <span className="font-mono font-bold text-[var(--text-primary)]">{c.val}</span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full brand-gradient"
                              style={{ width: `${c.val * 10}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {viewQuestion.feedback}
                  </p>

                  {viewQuestion.missingConcepts && viewQuestion.missingConcepts.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-amber-400 mb-1">Missing Concepts:</p>
                      <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                        {viewQuestion.missingConcepts.map((m, i) => (
                          <li key={i}>• {m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {viewQuestion.improvementSuggestions && viewQuestion.improvementSuggestions.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-[#39D9FF] mb-1">How to Improve:</p>
                      <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                        {viewQuestion.improvementSuggestions.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {viewQuestion.modelAnswer && (
                    <div className="rounded-xl border border-[#7957FF]/25 bg-[#7957FF]/10 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B9A7FF] mb-1">
                        Suggested Model Answer
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                        {viewQuestion.modelAnswer}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={nextQuestion}
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    {session.status === "completed" ? "View Final Viva Report" : "Next Question"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

export default function VivaPage() {
  return (
    <Suspense fallback={<AppShell title="AI Viva Simulator"><PageLoader /></AppShell>}>
      <VivaContent />
    </Suspense>
  );
}
