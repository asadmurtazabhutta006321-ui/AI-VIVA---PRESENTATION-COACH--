"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Lock } from "lucide-react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { useToast } from "@/components/providers/toast-provider";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const { toast } = useToast();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired reset token.");
        return;
      }
      setDone(true);
      toast("Password updated! Please sign in.", "success");
      setTimeout(() => router.push("/login"), 1600);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <p className="text-sm text-rose-400 text-center">
        Missing password reset token. Request a new link from{" "}
        <Link href="/forgot-password" className="underline text-[#39D9FF]">
          Forgot Password
        </Link>
        .
      </p>
    );
  }

  if (done) {
    return (
      <div className="space-y-3 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <p className="text-sm text-[var(--text-primary)] font-medium">Password updated successfully!</p>
        <p className="text-xs text-[var(--text-muted)]">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
          {error}
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
          New Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="vm-input py-3 pl-10 pr-4 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
          Confirm Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat new password"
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
        Update Password
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your VivaMate AI account."
      footer={
        <Link href="/login" className="font-semibold text-[#39D9FF] hover:underline">
          Back to Sign In
        </Link>
      }
    >
      <Suspense fallback={<div className="text-center text-sm text-[var(--text-muted)]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
