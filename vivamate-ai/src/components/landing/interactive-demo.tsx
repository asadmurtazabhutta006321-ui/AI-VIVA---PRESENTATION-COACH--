"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, CheckCircle2, Mic, Sparkles, Clock } from "lucide-react";

type DemoTab = "explainer" | "viva" | "pitch";

const TABS: { id: DemoTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "explainer", label: "Roman Urdu Explainer", icon: BookOpen },
  { id: "viva", label: "AI Viva Evaluation", icon: Mic },
  { id: "pitch", label: "30-Second Pitch", icon: Sparkles },
];

export function InteractiveDemo() {
  const [active, setActive] = useState<DemoTab>("explainer");
  const [lang, setLang] = useState<"roman-urdu" | "en">("roman-urdu");

  return (
    <div className="glass-card overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
      {/* Top tab bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = active === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? "brand-gradient text-white shadow-lg shadow-[#7957FF]/30"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
        <span className="rounded-full border border-[#39D9FF]/30 bg-[#39D9FF]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#39D9FF]">
          Interactive Sample Preview
        </span>
      </div>

      {/* Content */}
      <div className="p-5 sm:p-8 min-h-[290px]">
        <AnimatePresence mode="wait">
          {active === "explainer" && (
            <motion.div
              key="explainer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B9A7FF]">
                    Slide 4 · Database Normalization
                  </span>
                  <h4 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    Third Normal Form (3NF)
                  </h4>
                </div>
                <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1">
                  <button
                    onClick={() => setLang("roman-urdu")}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      lang === "roman-urdu" ? "bg-[#7957FF] text-white" : "text-[var(--text-muted)]"
                    }`}
                  >
                    Roman Urdu
                  </button>
                  <button
                    onClick={() => setLang("en")}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      lang === "en" ? "bg-[#7957FF] text-white" : "text-[var(--text-muted)]"
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {lang === "roman-urdu" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <p className="text-xs font-semibold text-[#39D9FF]">Simple Definition</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      3NF ka matlab hai ke table 2NF mein ho aur koi bhi non-key column doosray non-key column
                      par depend na kare. Har column sirf primary key par seedha depend karna chahiye.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <p className="text-xs font-semibold text-[#B9A7FF]">Real-Life Example</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      Agar Student table mein Student_ID, Dept_ID aur Dept_Head_Name ek sath hon, to Dept_Head_Name
                      student nahi balkay Dept_ID par depend karta hai. Isay alag Department table mein rakhna 3NF hai.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <p className="text-xs font-semibold text-[#39D9FF]">Simple Definition</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      A table is in Third Normal Form (3NF) when it is already in 2NF and has no transitive
                      dependency—meaning every non-key attribute depends directly on the primary key alone.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                    <p className="text-xs font-semibold text-[#B9A7FF]">Real-Life Example</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      Storing Department Head inside the Student table links it indirectly via Department ID.
                      Moving Department details to their own table eliminates update anomalies.
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[#7957FF]/25 bg-[#7957FF]/8 px-4 py-3 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Possible Teacher Question:</strong>{" "}
                &ldquo;If 3NF reduces redundancy so well, why do real-world analytics databases sometimes denormalize?&rdquo;
              </div>
            </motion.div>
          )}

          {active === "viva" && (
            <motion.div
              key="viva"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 md:grid-cols-5"
            >
              <div className="md:col-span-3 space-y-3">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#39D9FF]">
                    Teacher Question (Hard)
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                    What is the key difference between REST APIs and GraphQL, and when would you avoid GraphQL?
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Student Attempt
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    REST uses multiple URLs and sometimes gives extra data, while GraphQL uses one endpoint
                    where client picks fields it needs.
                  </p>
                </div>
              </div>

              <div className="md:col-span-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Rubric Evaluation
                  </span>
                  <span className="font-mono text-lg font-bold text-emerald-400">7.5/10</span>
                </div>
                {[
                  { label: "Understanding", val: 85 },
                  { label: "Completeness", val: 60 },
                  { label: "Clarity", val: 80 },
                ].map((c) => (
                  <div key={c.label}>
                    <div className="flex justify-between text-[11px] text-[var(--text-secondary)] mb-1">
                      <span>{c.label}</span>
                      <span className="font-mono">{(c.val / 10).toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full brand-gradient" style={{ width: `${c.val}%` }} />
                    </div>
                  </div>
                ))}
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed pt-1">
                  <strong className="text-amber-400">Missing:</strong> HTTP caching simplicity in REST and query-complexity risks in GraphQL.
                </p>
              </div>
            </motion.div>
          )}

          {active === "pitch" && (
            <motion.div
              key="pitch"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 md:grid-cols-2"
            >
              <div className="rounded-2xl border border-rose-400/20 bg-rose-500/5 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                  Original Rough Answer
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  &ldquo;Sir basically machine learning model learns from data and like overfitting means it memorizes
                  data so on new data it gives bad result I think.&rdquo;
                </p>
              </div>
              <div className="rounded-2xl border border-[#39D9FF]/30 bg-[#39D9FF]/8 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#39D9FF]">
                    30-Second Speaking Pitch
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> ~18 sec
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                  &ldquo;Overfitting happens when a machine learning model memorizes training data—including its
                  noise—instead of learning general patterns. As a result, it scores high during training
                  but performs poorly on unseen test data. We prevent it using regularization, cross-validation, or more data.&rdquo;
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["Generalization", "Training Noise", "Regularization", "Cross-Validation"].map((kw) => (
                    <span key={kw} className="rounded-full bg-[#7957FF]/20 px-2.5 py-0.5 text-[10px] font-medium text-[#B9A7FF]">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
