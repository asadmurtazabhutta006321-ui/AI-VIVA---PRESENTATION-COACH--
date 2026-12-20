"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import { AuthLayout } from "@/components/auth/auth-layout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process request.");
        return;
      }
      setSent(true);
      if (data.resetPath) setDevResetUrl(data.resetPath);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we'll generate a secure password reset link."
      footer={
        <>
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-[#39D9FF] hover:underline">
            Back to Sign In
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            If an account exists for <strong className="text-[var(--text-primary)]">{email}</strong>, a
            password reset link has been generated.
          </p>
          {devResetUrl && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3 text-left text-xs text-[var(--text-secondary)]">
              <p className="font-semibold text-amber-400 mb-1">Local Mode Reset Link</p>
              <p className="mb-2">No email server is configured in local mode. Use this one-time link:</p>
              <Link href={devResetUrl} className="font-semibold text-[#39D9FF] underline break-all">
                Open Password Reset Page →
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Account Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="vm-input py-3 pl-10 pr-4 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Send Reset Link
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
