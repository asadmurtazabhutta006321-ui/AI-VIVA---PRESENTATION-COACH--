"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  StickyNote,
  Tag,
  Minimize2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState, PageLoader } from "@/components/ui/common";
import { DemoBadge } from "@/components/ui/status-banner";
import { useToast } from "@/components/providers/toast-provider";
import type { Language, Presentation, TopicExplanation } from "@/types";

function ExplainerContent() {
  const params = useSearchParams();
  const initialDocId = params.get("presentationId") || "";
  const initialExplanationId = params.get("explanationId") || "";
  const { toast } = useToast();

  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [selectedId, setSelectedId] = useState(initialDocId);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [language, setLanguage] = useState<Language>("roman-urdu");
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [explanation, setExplanation] = useState<TopicExplanation | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/presentations", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const list: Presentation[] = data.presentations || [];
        setPresentations(list);
        if (!selectedId && list.length > 0 && !initialExplanationId) {
          setSelectedId(list[0].id);
        }
      })
      .finally(() => setLoadingDocs(false));
  }, [selectedId, initialExplanationId]);

  useEffect(() => {
    if (!initialExplanationId) return;
    fetch(`/api/explanations/${initialExplanationId}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.explanation) {
          setExplanation(data.explanation);
          setSelectedId(data.explanation.presentationId);
          setSectionIndex(data.explanation.sectionIndex);
          setLanguage(data.explanation.language);
        }
      });
  }, [initialExplanationId]);

  const currentDoc = presentations.find((p) => p.id === selectedId) || null;
  const totalSections = currentDoc?.sections.length || 0;

  const generate = useCallback(
    async (
      targetDocId: string,
      targetSection: number,
      targetLang: Language,
      mode: "standard" | "explain-again" | "simplify" = "standard"
    ) => {
      if (!targetDocId) return;
      setGenerating(true);
      setError("");
      try {
        const res = await fetch("/api/ai/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            presentationId: targetDocId,
            sectionIndex: targetSection,
            language: targetLang,
            mode,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to generate explanation.");
          return;
        }
        setExplanation(data.explanation);
        toast(
          mode === "simplify"
            ? "Simplified explanation ready!"
            : mode === "explain-again"
              ? "Fresh explanation generated!"
              : "Topic explanation saved to history!",
          "success"
        );
      } catch {
        setError("Network error while generating explanation.");
      } finally {
        setGenerating(false);
      }
    },
    [toast]
  );

  const buildNotesText = (exp: TopicExplanation) =>
    [
      `# ${exp.topicName} (${exp.language === "roman-urdu" ? "Roman Urdu" : "English"})`,
      `\n## Simple Definition\n${exp.simpleDefinition}`,
      `\n## Detailed Explanation\n${exp.detailedExplanation}`,
      `\n## Important Key Points\n${exp.importantKeyPoints.map((k) => `- ${k}`).join("\n")}`,
      `\n## Real-Life Example\n${exp.realLifeExample}`,
      `\n## Important Terminology\n${exp.importantTerminology.map((t) => `- ${t.term}: ${t.meaning}`).join("\n")}`,
      `\n## Possible Teacher Questions\n${exp.possibleTeacherQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
      `\n## Short Revision Notes\n${exp.shortRevisionNotes}`,
    ].join("\n");

  if (loadingDocs) {
    return (
      <AppShell title="AI Presentation Explainer">
        <PageLoader label="Loading your presentations..." />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="AI Presentation Explainer"
      subtitle="Understand every slide in simple English or natural Roman Urdu (not Hindi)."
    >
      {presentations.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Upload a presentation first"
          description="Add a PDF, DOCX, TXT deck or paste your notes so VivaMate AI can explain every topic step by step."
          actionLabel="Go to Upload"
          actionHref="/upload"
        />
      ) : (
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="glass-card rounded-3xl p-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-12 items-end">
              <div className="md:col-span-5">
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Presentation
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setSectionIndex(0);
                    setExplanation(null);
                  }}
                  className="vm-input px-3.5 py-2.5 text-sm"
                >
                  {presentations.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#131936] text-white">
                      {p.title} ({p.sections.length} sections)
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Slide / Topic
                </label>
                <select
                  value={sectionIndex}
                  onChange={(e) => setSectionIndex(Number(e.target.value))}
                  className="vm-input px-3.5 py-2.5 text-sm"
                >
                  {currentDoc?.sections.map((s) => (
                    <option key={s.index} value={s.index} className="bg-[#131936] text-white">
                      {s.index + 1}. {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Language
                </label>
                <div className="grid grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1">
                  <button
                    onClick={() => setLanguage("roman-urdu")}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                      language === "roman-urdu"
                        ? "brand-gradient text-white shadow"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    Roman Urdu
                  </button>
                  <button
                    onClick={() => setLanguage("en")}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                      language === "en"
                        ? "brand-gradient text-white shadow"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => generate(selectedId, sectionIndex, language, "standard")}
                  disabled={generating}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {generating ? "Explaining..." : "Generate Explanation"}
                </button>
                <button
                  onClick={() => generate(selectedId, sectionIndex, language, "explain-again")}
                  disabled={generating || !explanation}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Explain Again
                </button>
                <button
                  onClick={() => generate(selectedId, sectionIndex, language, "simplify")}
                  disabled={generating || !explanation}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Simplify More
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const next = Math.max(0, sectionIndex - 1);
                    setSectionIndex(next);
                    generate(selectedId, next, language, "standard");
                  }}
                  disabled={generating || sectionIndex <= 0}
                  className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous Topic
                </button>
                <button
                  onClick={() => {
                    const next = Math.min(totalSections - 1, sectionIndex + 1);
                    setSectionIndex(next);
                    generate(selectedId, next, language, "standard");
                  }}
                  disabled={generating || sectionIndex >= totalSections - 1}
                  className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-40"
                >
                  Next Topic
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-400">
              {error}
            </div>
          )}

          {/* Output */}
          {generating ? (
            <PageLoader
              label={`Generating ${language === "roman-urdu" ? "natural Roman Urdu" : "simple English"} breakdown...`}
            />
          ) : explanation ? (
            <div className="space-y-4">
              <div className="glass-card rounded-3xl p-5 sm:p-6 border border-[var(--border-glow)]">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="rounded-full bg-[#7957FF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#B9A7FF]">
                        Section {explanation.sectionIndex + 1} of {totalSections}
                      </span>
                      <span className="rounded-full bg-[#39D9FF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#39D9FF]">
                        {explanation.language === "roman-urdu" ? "Simple Roman Urdu" : "Simple English"}
                      </span>
                      <DemoBadge isDemo={explanation.isDemo} provider={explanation.provider} />
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                      1. {explanation.topicName}
                    </h2>
                  </div>
                  <CopyButton text={buildNotesText(explanation)} label="Copy Notes" />
                </div>

                {/* 2. Simple Definition */}
                <div className="rounded-2xl border border-[#39D9FF]/25 bg-[#39D9FF]/8 p-4 mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#39D9FF]">
                    2. Simple Definition
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[var(--text-primary)]">
                    {explanation.simpleDefinition}
                  </p>
                </div>

                {/* 3. Detailed Explanation */}
                <div className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9A7FF] mb-1.5">
                    3. Detailed Explanation
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
                    {explanation.detailedExplanation}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* 4. Important Key Points */}
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#39D9FF] mb-2.5">
                      4. Important Key Points
                    </h3>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {explanation.importantKeyPoints.map((pt, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#39D9FF]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 5. Real-Life Example */}
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                      <Lightbulb className="h-3.5 w-3.5" />
                      5. Real-Life Example
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {explanation.realLifeExample}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* 6. Important Terminology */}
                <div className="glass-card rounded-3xl p-5">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B9A7FF] mb-3">
                    <Tag className="h-3.5 w-3.5" />
                    6. Important Terminology
                  </h3>
                  <div className="space-y-2.5">
                    {explanation.importantTerminology.map((t, i) => (
                      <div key={i} className="rounded-xl bg-[var(--bg-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--text-primary)]">{t.term}</p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. Possible Teacher Questions */}
                <div className="glass-card rounded-3xl p-5">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
                    <HelpCircle className="h-3.5 w-3.5" />
                    7. Possible Teacher Questions
                  </h3>
                  <ol className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                    {explanation.possibleTeacherQuestions.map((q, i) => (
                      <li key={i} className="flex gap-2.5 rounded-xl bg-[var(--bg-muted)] p-3">
                        <span className="font-mono text-xs font-bold text-amber-400">Q{i + 1}</span>
                        <span className="text-xs sm:text-sm leading-snug text-[var(--text-primary)]">{q}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* 8. Short Revision Notes */}
              <div className="glass-card rounded-3xl p-5 border border-[#7957FF]/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#39D9FF]">
                    <StickyNote className="h-3.5 w-3.5" />
                    8. Short Revision Notes
                  </h3>
                  <CopyButton text={explanation.shortRevisionNotes} label="Copy Summary" />
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                  {explanation.shortRevisionNotes}
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Select a topic and click Generate Explanation"
              description="VivaMate AI will break your slide down into 8 clear, student-friendly sections in English or natural Roman Urdu."
              actionLabel="Generate Explanation"
              onAction={() => generate(selectedId, sectionIndex, language, "standard")}
            />
          )}
        </div>
      )}
    </AppShell>
  );
}

export default function ExplainerPage() {
  return (
    <Suspense fallback={<AppShell title="AI Presentation Explainer"><PageLoader /></AppShell>}>
      <ExplainerContent />
    </Suspense>
  );
}
