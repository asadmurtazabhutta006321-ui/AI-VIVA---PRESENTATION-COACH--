"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, Mic, Sparkles } from "lucide-react";

const PARTICLES = [
  { top: "12%", left: "14%", size: 4, delay: 0 },
  { top: "22%", left: "82%", size: 5, delay: 1.1 },
  { top: "68%", left: "10%", size: 3, delay: 0.7 },
  { top: "78%", left: "86%", size: 4, delay: 1.8 },
  { top: "40%", left: "6%", size: 3, delay: 2.2 },
  { top: "55%", left: "92%", size: 5, delay: 0.4 },
  { top: "15%", left: "50%", size: 3, delay: 1.5 },
  { top: "86%", left: "44%", size: 4, delay: 2.6 },
];

export function HeroOrb() {
  return (
    <div className="relative mx-auto flex h-[380px] w-full max-w-[480px] items-center justify-center sm:h-[440px]">
      {/* Ambient particles */}
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute rounded-full bg-[#39D9FF]"
          style={{
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            boxShadow: "0 0 12px rgba(57,217,255,0.85)",
          }}
          animate={{ y: [0, -14, 0], opacity: [0.25, 0.9, 0.25] }}
          transition={{ duration: 4.5 + i * 0.35, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}

      {/* Outer orbital rings */}
      <div className="absolute h-72 w-72 rounded-full border border-[#7957FF]/25 sm:h-80 sm:w-80 animate-pulse-ring" />
      <div className="absolute h-56 w-56 rounded-full border border-dashed border-[#39D9FF]/30 sm:h-64 sm:w-64 animate-spin-slow" />

      {/* Central glowing AI Orb */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-44 w-44 items-center justify-center rounded-full sm:h-52 sm:w-52"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #B9A7FF 22%, #7957FF 52%, #1A245E 85%, #0B1024 100%)",
          boxShadow:
            "0 0 70px rgba(121,87,255,0.65), 0 0 130px rgba(57,217,255,0.28), inset -18px -22px 38px rgba(10,14,31,0.75)",
        }}
      >
        <div
          className="absolute inset-3 rounded-full border border-white/25"
          style={{
            background: "radial-gradient(circle at 70% 75%, rgba(57,217,255,0.35), transparent 55%)",
          }}
        />
        <div className="relative flex flex-col items-center gap-1 text-white drop-shadow">
          <Sparkles className="h-7 w-7 text-white" />
          <span className="font-display text-xs font-bold tracking-[0.22em] uppercase text-white/95">
            VivaMate
          </span>
          <span className="text-[10px] font-medium text-[#39D9FF]">AI Coach Active</span>
        </div>
      </motion.div>

      {/* Floating Presentation Card */}
      <motion.div
        initial={{ opacity: 0, x: -24, y: -12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="glass-card animate-float-slow absolute left-0 top-6 w-48 rounded-2xl p-3 sm:-left-2 sm:w-52"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7957FF]/20 text-[#B9A7FF]">
            <FileText className="h-3.5 w-3.5" />
          </div>
          <span>OS_Scheduling.pdf</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
          <div className="h-full w-4/5 rounded-full brand-gradient" />
        </div>
        <p className="mt-1.5 text-[10px] text-[var(--text-muted)]">14 slides explained · EN & Roman Urdu</p>
      </motion.div>

      {/* Floating Viva Question Card */}
      <motion.div
        initial={{ opacity: 0, x: 24, y: 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 0.45 }}
        className="glass-card animate-float-alt absolute right-0 top-12 w-48 rounded-2xl p-3 sm:-right-2 sm:w-56"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#39D9FF]">
            <Mic className="h-3 w-3" />
            AI Examiner
          </span>
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-semibold text-amber-400">
            Tricky
          </span>
        </div>
        <p className="mt-1.5 text-[11px] font-medium leading-snug text-[var(--text-primary)]">
          &ldquo;Why does Round Robin fail when time quantum is too small?&rdquo;
        </p>
      </motion.div>

      {/* Floating Evaluation Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.65 }}
        className="glass-card animate-float-slow absolute bottom-4 left-6 right-6 mx-auto flex max-w-[260px] items-center gap-3 rounded-2xl px-3.5 py-2.5"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[var(--text-primary)]">Answer Evaluated</span>
            <span className="font-mono text-xs font-bold text-emerald-400">8.5/10</span>
          </div>
          <p className="truncate text-[10px] text-[var(--text-muted)]">
            Add context-switch overhead example
          </p>
        </div>
      </motion.div>
    </div>
  );
}
