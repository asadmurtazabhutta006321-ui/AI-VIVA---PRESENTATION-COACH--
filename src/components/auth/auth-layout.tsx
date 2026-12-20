"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12 border-r border-[var(--border-subtle)] bg-[#0C122A] text-white">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#7957FF]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#39D9FF]/22 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />

        <div className="relative z-10">
          <Link href="/">
            <BrandLogo className="[&_span]:text-white" showSubtitle />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-[#39D9FF]">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Student Study Platform
          </div>
          <h2 className="font-display text-4xl font-bold leading-tight">
            Prepare smarter for every{" "}
            <span className="bg-gradient-to-r from-[#B9A7FF] to-[#39D9FF] bg-clip-text text-transparent">
              viva & presentation.
            </span>
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Upload your slides, understand tough concepts in natural Roman Urdu or English,
            practice strict examiner questions, and refine 30-second speaking pitches.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            {[
              "PDF, DOCX & TXT slide-wise text extraction",
              "Evaluations scored out of 10 with rubric criteria",
              "All sessions & analytics saved to your profile",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#39D9FF]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Protected accounts · Scrypt password hashing · HTTP-only sessions
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              ← Back to Home
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto w-full max-w-md my-10"
        >
          <div className="mb-7">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          </div>

          <div className="glass-card rounded-3xl p-6 sm:p-8">{children}</div>

          <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">{footer}</div>
        </motion.div>

        <p className="text-center text-xs text-[var(--text-muted)]">
          VivaMate AI · Turn Presentation Stress Into Confidence
        </p>
      </div>
    </div>
  );
}
