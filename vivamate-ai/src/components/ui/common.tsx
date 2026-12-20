"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Sparkles, ShieldCheck } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function PageLoader({ label = "Loading workspace..." }: { label?: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 text-center">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-[#7957FF]/25" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#39D9FF] border-r-[#7957FF] animate-spin" />
        <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-[#B9A7FF]" />
      </div>
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon = BookOpen,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7957FF]/20 to-[#39D9FF]/15 border border-[var(--border-glow)]">
        <Icon className="h-6 w-6 text-[#39D9FF]" />
      </div>
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button onClick={onAction} className="btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ScorePill({ score }: { score: number }) {
  const color =
    score >= 8
      ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-400"
      : score >= 6
        ? "border-[#39D9FF]/35 bg-[#39D9FF]/12 text-[#39D9FF]"
        : score >= 4
          ? "border-amber-400/35 bg-amber-500/12 text-amber-400"
          : "border-rose-400/35 bg-rose-500/12 text-rose-400";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${color}`}>
      <ShieldCheck className="h-3 w-3" />
      {score.toFixed(1)}/10
    </span>
  );
}
