"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  FileUp,
  Languages,
  MessageSquareQuote,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Zap,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { BrandLogo } from "@/components/ui/brand-logo";
import { HeroOrb } from "@/components/landing/hero-orb";
import { InteractiveDemo } from "@/components/landing/interactive-demo";

const STEPS = [
  {
    num: "01",
    title: "Upload Your Slides or Notes",
    desc: "Drop a PDF, DOCX, TXT file, or paste your topic outline. VivaMate extracts text slide-by-slide and identifies key concepts.",
    icon: Upload,
  },
  {
    num: "02",
    title: "Learn in English or Roman Urdu",
    desc: "Get crisp, beginner-friendly breakdowns with definitions, real-life analogies, terminology, and revision notes.",
    icon: Languages,
  },
  {
    num: "03",
    title: "Face the AI Viva Examiner",
    desc: "Answer realistic teacher questions one by one without spoilers, then receive strict rubric scoring out of 10.",
    icon: Mic,
  },
  {
    num: "04",
    title: "Refine & Track Confidence",
    desc: "Turn rough drafts into 30-second speaking pitches and track topic-wise progress in your analytics dashboard.",
    icon: BarChart3,
  },
];

const FEATURES = [
  {
    title: "Smart Document Upload",
    desc: "Drag-and-drop PDF, DOCX, TXT, or pasted text with automatic sectioning and key-topic extraction.",
    icon: FileUp,
    accent: "from-[#7957FF] to-[#5B6DFF]",
  },
  {
    title: "Bilingual AI Explainer",
    desc: "Natural Roman Urdu (never Hindi) and simple English explanations with 8 structured study sections.",
    icon: BookOpen,
    accent: "from-[#39D9FF] to-[#0EA5E9]",
  },
  {
    title: "Interactive Viva Simulator",
    desc: "Choose Easy to Expert difficulty, 5 to 20 questions, and get detailed 5-criteria feedback out of 10.",
    icon: Mic,
    accent: "from-[#9174FF] to-[#7957FF]",
  },
  {
    title: "30-Second Answer Refiner",
    desc: "Transform hesitant answers into confident English, Roman Urdu, and concise spoken pitches side-by-side.",
    icon: Sparkles,
    accent: "from-[#39D9FF] to-[#7957FF]",
  },
  {
    title: "AI Question Bank Generator",
    desc: "Generate basic, conceptual, technical, tricky teacher, critical thinking, and real-world questions.",
    icon: MessageSquareQuote,
    accent: "from-[#B9A7FF] to-[#7957FF]",
  },
  {
    title: "Real Progress Analytics",
    desc: "Every session is saved. Inspect score trends, weak concepts, and weekly practice velocity over time.",
    icon: BarChart3,
    accent: "from-[#39D9FF] to-[#2DD4BF]",
  },
];

const WHY_ITEMS = [
  {
    icon: Languages,
    title: "Built for Bilingual Students",
    desc: "Understand complex university topics first in natural Roman Urdu, then deliver polished answers in professional English.",
  },
  {
    icon: Target,
    title: "Strict Yet Supportive Rubric",
    desc: "Evaluates Concept Understanding, Technical Accuracy, Completeness, Clarity, and Examples—never generic praise.",
  },
  {
    icon: ShieldCheck,
    title: "Grounded & Transparent AI",
    desc: "Answers stay anchored to your slides, and Demo Mode is clearly labeled whenever no live API key is configured.",
  },
  {
    icon: Zap,
    title: "Fast, Exam-Night Ready",
    desc: "Jump from raw slide deck to revision notes, tricky viva questions, and a 30-second pitch in minutes.",
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: "Areeba K.",
    role: "BS Computer Science (Sample Profile)",
    quote:
      "The Roman Urdu explainer helped me finally grasp deadlock avoidance before my OS viva, and the 30-second pitch made me sound calm in front of the panel.",
  },
  {
    name: "Hamza R.",
    role: "Software Engineering Student (Sample Profile)",
    quote:
      "Having a strict examiner grade my answers out of 10 and tell me exact missing concepts showed me where my slides weren't enough.",
  },
  {
    name: "Sana M.",
    role: "Data Science Undergraduate (Sample Profile)",
    quote:
      "I uploaded my FYP proposal PDF and practiced 15 tricky teacher questions the night before. My confidence doubled.",
  },
];

const FAQS = [
  {
    q: "Which file formats can I upload?",
    a: "VivaMate AI supports PDF, DOCX, TXT files (up to 10 MB), plus direct pasted text. Text is extracted on the server and split into sections or slides automatically.",
  },
  {
    q: "How is Roman Urdu generated?",
    a: "When you choose Roman Urdu, our AI prompt explicitly instructs natural Pakistani university-style Roman Urdu (written in English script, avoiding Hindi vocabulary) so every concept feels effortless to read.",
  },
  {
    q: "Do I need an API key to try the app?",
    a: "No. You can run VivaMate AI right away in clearly-labeled Demo Mode to test every page, upload flow, viva loop, and chart. To activate live LLM intelligence, simply add your GEMINI_API_KEY or OPENAI_API_KEY to .env.local.",
  },
  {
    q: "Does the AI reveal the viva answer before I try?",
    a: "Never. During a live viva simulation, the model answer and missing concepts remain hidden until you submit your own attempt, keeping practice realistic.",
  },
  {
    q: "Are my uploaded slides and history saved?",
    a: "Yes. Every presentation, explanation, viva session, refined answer, and generated question set is persisted to your database (Supabase PostgreSQL in production, or local persistent storage during development).",
  },
];

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7957FF]/35 bg-[#7957FF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B9A7FF] mb-6">
                <Sparkles className="h-3.5 w-3.5 text-[#39D9FF]" />
                AI-Powered University Viva & Presentation Platform
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight leading-[1.08] sm:text-5xl lg:text-6xl">
                <span className="text-[var(--text-primary)]">Turn Presentation Stress</span>{" "}
                <span className="gradient-text">Into Confidence.</span>
              </h1>

              <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                Your personal AI-powered viva coach. Understand concepts, practice tough questions,
                improve your answers, and present with confidence.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/signup"
                  className="btn-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-semibold"
                >
                  Start Practicing Free
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
                <a
                  href="#features"
                  className="btn-secondary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-medium"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#39D9FF]" />
                  PDF, DOCX & TXT Upload
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7957FF]" />
                  English & Roman Urdu
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live Score /10 Feedback
                </span>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <HeroOrb />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#39D9FF]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              From Raw Slides to Viva Mastery in 4 Steps
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="glass-card glass-card-hover relative rounded-3xl p-6"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7957FF]/25 to-[#39D9FF]/20 border border-[var(--border-glow)]">
                      <Icon className="h-5 w-5 text-[#39D9FF]" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-[var(--text-muted)]/40">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI FEATURES */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9A7FF]">
              AI Features
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Everything You Need to Ace Your Next Presentation
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)]">
              One cohesive workspace built specifically for university seminars, lab defenses, and FYP vivas.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="glass-card glass-card-hover rounded-3xl p-6"
                >
                  <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.accent} text-white shadow-lg shadow-[#7957FF]/25`}>
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY VIVAMATE AI */}
      <section className="py-20 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#39D9FF]">
                Why VivaMate AI?
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight">
                Designed Around How University Students Actually Prepare
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Reading slides passively rarely survives a tough teacher question. VivaMate forces active
                recall, catches gaps in your reasoning, and polishes the way you speak out loud.
              </p>
              <div className="mt-6">
                <Link
                  href="/signup"
                  className="btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
                >
                  Create Free Student Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {WHY_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="glass-card rounded-3xl p-5">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#7957FF]/15 text-[#B9A7FF]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMO */}
      <section id="demo" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#39D9FF]">
              Interactive Demo
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Preview the VivaMate Experience
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Toggle between Roman Urdu explanations, rubric evaluations, and 30-second speaking pitches.
            </p>
          </div>
          <InteractiveDemo />
        </div>
      </section>

      {/* TESTIMONIALS (clearly marked as sample content) */}
      <section className="py-20 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9A7FF]">
                Student Stories
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                Built for Real Viva Pressure
              </h2>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-500 dark:text-amber-300">
              Sample Content — Illustrative Testimonials
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card rounded-3xl p-6 flex flex-col justify-between">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-xs font-bold text-white">
                    {t.name.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{t.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#39D9FF]">FAQ</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="glass-card rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4.5 w-4.5 shrink-0 text-[#39D9FF] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card relative overflow-hidden rounded-[2rem] p-8 sm:p-12 text-center border border-[var(--border-glow)]">
            <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#7957FF]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#39D9FF]/25 blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                Ready to Walk Into Your Viva Prepared?
              </h2>
              <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-[var(--text-secondary)]">
                Upload your presentation, hear the tough questions before the examiner asks them,
                and speak with clarity.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/signup"
                  className="btn-primary inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-semibold"
                >
                  Start Practicing Free
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
                <Link
                  href="/login"
                  className="btn-secondary rounded-2xl px-7 py-3.5 text-sm sm:text-base font-medium"
                >
                  Sign In to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/70 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <BrandLogo showSubtitle />
            <div className="flex flex-wrap gap-5 text-sm text-[var(--text-secondary)]">
              <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition">Dashboard</Link>
              <Link href="/upload" className="hover:text-[var(--text-primary)] transition">Upload</Link>
              <Link href="/viva" className="hover:text-[var(--text-primary)] transition">AI Viva</Link>
              <Link href="/refiner" className="hover:text-[var(--text-primary)] transition">Answer Refiner</Link>
              <Link href="/setup" className="hover:text-[var(--text-primary)] transition">API Setup</Link>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <p>© {new Date().getFullYear()} VivaMate AI. Your Smart Presentation & Viva Coach.</p>
            <p>Built with Next.js, TypeScript, Tailwind CSS & Framer Motion.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
