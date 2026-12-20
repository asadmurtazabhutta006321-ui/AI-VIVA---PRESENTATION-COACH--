"use client";

import React, { useEffect, useState } from "react";
import { Clock, Info, Loader2, Sparkles, Wand2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { CopyButton } from "@/components/ui/copy-button";
import { DemoBadge } from "@/components/ui/status-banner";
import { useToast } from "@/components/providers/toast-provider";
import { estimateSpeakingSeconds } from "@/lib/utils";
import type { Presentation, RefineAction, RefinedAnswer } from "@/types";

const REFINE_CONTROLS: { action: RefineAction; label: string }[] = [
  { action: "professional", label: "More Professional" },
  { action: "shorter", label: "Shorter" },
  { action: "easier", label: "Easier to Speak" },
  { action: "confident", label: "Boost Confidence" },
  { action: "example", label: "Add Example" },
];

export default function RefinerPage() {
  const { toast } = useToast();
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [presentationId, setPresentationId] = useState("");
  const [questionContext, setQuestionContext] = useState("");
  const [originalAnswer, setOriginalAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activeAction, setActiveAction] = useState<RefineAction>("default");
  const [result, setResult] = useState<RefinedAnswer | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/presentations", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPresentations(d.presentations || []))
      .catch(() => {});
  }, []);

  const refine = async (action: RefineAction = "default") => {
    if (originalAnswer.trim().length < 8) {
      setError("Please enter a rough answer (at least 8 characters).");
      return;
    }
    setError("");
    setSubmitting(true);
    setActiveAction(action);
    try {
      const res = await fetch("/api/ai/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalAnswer: originalAnswer.trim(),
          questionContext: questionContext.trim() || undefined,
          presentationId: presentationId || undefined,
          action,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not refine answer.");
        return;
      }
      setResult(data.refined);
      toast("Answer refined & saved to history!", "success");
    } catch {
      setError("Network error while refining answer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="AI Answer Refiner & 30-Second Pitch"
      subtitle="Transform hesitant answers into clear, confident English, Roman Urdu, and spoken pitches."
    >
      <div className="space-y-6">
        {/* Side-by-side layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Original Answer Input */}
          <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Your Rough Answer
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">
                {originalAnswer.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            {presentations.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Ground in Presentation <span className="font-normal text-[var(--text-muted)]">(optional)</span>
                </label>
                <select
                  value={presentationId}
                  onChange={(e) => setPresentationId(e.target.value)}
                  className="vm-input px-3.5 py-2 text-xs sm:text-sm"
                >
                  <option value="" className="bg-[#131936] text-white">No specific slide deck</option>
                  {presentations.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#131936] text-white">
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Teacher Question <span className="font-normal text-[var(--text-muted)]">(optional)</span>
              </label>
              <input
                type="text"
                value={questionContext}
                onChange={(e) => setQuestionContext(e.target.value)}
                placeholder="e.g., What is overfitting in machine learning?"
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Rough or Incomplete Answer
              </label>
              <textarea
                rows={7}
                value={originalAnswer}
                onChange={(e) => setOriginalAnswer(e.target.value)}
                placeholder="Sir basically overfitting means when the model memorizes the training data too much so when new data comes it gives wrong answers..."
                className="vm-input p-4 text-sm leading-relaxed resize-y"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-400">
                {error}
              </div>
            )}

            <button
              onClick={() => refine("default")}
              disabled={submitting}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold cursor-pointer"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {submitting ? "Refining Your Answer..." : "Refine My Answer"}
            </button>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Quick Adjustments
              </p>
              <div className="flex flex-wrap gap-2">
                {REFINE_CONTROLS.map((ctrl) => (
                  <button
                    key={ctrl.action}
                    disabled={submitting}
                    onClick={() => refine(ctrl.action)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                      activeAction === ctrl.action && result
                        ? "border border-[#39D9FF]/40 bg-[#39D9FF]/15 text-[#39D9FF]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:border-[var(--border-glow)]"
                    }`}
                  >
                    {ctrl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Refined Answer Side */}
          <div className="space-y-4">
            {!result ? (
              <div className="glass-card flex h-full min-h-[380px] flex-col items-center justify-center rounded-3xl p-8 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7957FF]/20 to-[#39D9FF]/15 border border-[var(--border-glow)]">
                  <Sparkles className="h-6 w-6 text-[#39D9FF]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Your polished pitch appears here
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
                  Side-by-side comparison with Professional English, Simple Roman Urdu, a 30-second
                  speaking version, detailed answer, and key viva keywords.
                </p>
              </div>
            ) : (
              <>
                {/* 30-Second Speaking Answer */}
                <div className="glass-card rounded-3xl p-5 border border-[var(--border-glow)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#39D9FF]">
                        30-Second Speaking Pitch
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#39D9FF]/12 px-2 py-0.5 text-[10px] font-medium text-[#39D9FF]">
                        <Clock className="h-3 w-3" />~{estimateSpeakingSeconds(result.thirtySecondPitch)}s
                      </span>
                      <DemoBadge isDemo={result.isDemo} provider={result.provider} />
                    </div>
                    <CopyButton text={result.thirtySecondPitch} />
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--text-primary)]">
                    {result.thirtySecondPitch}
                  </p>
                </div>

                {/* Professional English */}
                <div className="glass-card rounded-3xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B9A7FF]">
                      Professional English Answer
                    </span>
                    <CopyButton text={result.professionalEnglish} />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {result.professionalEnglish}
                  </p>
                </div>

                {/* Simple Roman Urdu */}
                <div className="glass-card rounded-3xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Simple Roman Urdu Answer
                    </span>
                    <CopyButton text={result.simpleRomanUrdu} />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {result.simpleRomanUrdu}
                  </p>
                </div>

                {/* Detailed Answer */}
                <div className="glass-card rounded-3xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Detailed Answer
                    </span>
                    <CopyButton text={result.detailedAnswer} />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
                    {result.detailedAnswer}
                  </p>
                </div>

                {/* Keywords */}
                <div className="glass-card rounded-3xl p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#39D9FF] mb-2.5">
                    Important Keywords to Mention
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.importantKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-[#7957FF]/30 bg-[#7957FF]/12 px-3 py-1 text-xs font-medium text-[#B9A7FF]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  {result.externalFactNote && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 text-xs text-amber-300">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{result.externalFactNote}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
