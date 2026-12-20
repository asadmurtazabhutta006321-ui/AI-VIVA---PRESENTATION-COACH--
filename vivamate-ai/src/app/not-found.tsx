import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="glass-card max-w-md w-full rounded-3xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl brand-gradient text-white">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">404</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          This study page could not be found. Let&apos;s get you back to VivaMate AI.
        </p>
        <Link
          href="/"
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
