"use client";

import React from "react";
import { CheckCircle2, Cpu, Database, Rocket, XCircle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { CopyButton } from "@/components/ui/copy-button";
import { useAuth } from "@/components/providers/auth-provider";

const ENV_SNIPPET = `# AI Provider (choose Gemini OR OpenAI)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash

# Optional OpenAI alternative
# OPENAI_API_KEY=your_openai_api_key_here
# OPENAI_MODEL=gpt-4o-mini

# Session security secret (generate a long random string)
SESSION_SECRET=replace-with-a-random-64-char-secret

# Production Database (Supabase PostgreSQL)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=false`;

export default function SetupPage() {
  const { status } = useAuth();

  return (
    <AppShell
      title="API & Database Setup"
      subtitle="Connect live Gemini/OpenAI keys and Supabase PostgreSQL for full production mode."
    >
      <div className="space-y-6">
        {/* Live Status Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Cpu className="h-4.5 w-4.5 text-[#39D9FF]" />
                AI Engine
              </span>
              {status?.aiConfigured ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-amber-400" />
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {status?.aiConfigured
                ? `Connected to live ${status.aiProvider.toUpperCase()} API.`
                : "Running in honest Demo Mode (sample structured responses derived from your text)."}
            </p>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Database className="h-4.5 w-4.5 text-[#B9A7FF]" />
                Database
              </span>
              {status?.databaseMode === "supabase" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-amber-400" />
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {status?.databaseMode === "supabase"
                ? "Connected to Supabase PostgreSQL."
                : "Using fallback JSON storage (ephemeral on serverless Vercel). Configure Supabase PostgreSQL for permanent cloud sync."}
            </p>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Rocket className="h-4.5 w-4.5 text-emerald-400" />
                Google OAuth
              </span>
              {status?.googleAuthEnabled ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-[var(--text-muted)]" />
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {status?.googleAuthEnabled
                ? "Enabled via Supabase Auth."
                : "Disabled until Supabase Google OAuth and NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true are set."}
            </p>
          </div>
        </div>

        {/* .env.local template */}
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                1. Configure Environment Variables (.env.local)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Copy these keys into <code>.env.local</code> (local) or Vercel Project Settings → Environment Variables (production).
              </p>
            </div>
            <CopyButton text={ENV_SNIPPET} label="Copy .env" />
          </div>
          <pre className="overflow-x-auto rounded-2xl bg-[#0A0E1F] p-4 text-xs text-slate-200 font-mono border border-white/10">
            {ENV_SNIPPET}
          </pre>
        </div>

        {/* Supabase Schema & Vercel Steps */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="glass-card rounded-3xl p-6 space-y-2.5">
            <h3 className="font-display text-base font-bold text-[#39D9FF]">
              2. Supabase Database Setup
            </h3>
            <ol className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)] list-decimal list-inside leading-relaxed">
              <li>Create a free project at supabase.com.</li>
              <li>Open SQL Editor → New Query.</li>
              <li>Paste and run the contents of <code>supabase/schema.sql</code> from this project.</li>
              <li>Copy Project URL, anon key, and service role key into your env vars.</li>
            </ol>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-2.5">
            <h3 className="font-display text-base font-bold text-[#B9A7FF]">
              3. Deploy to Vercel
            </h3>
            <ol className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)] list-decimal list-inside leading-relaxed">
              <li>Push this project folder to a GitHub repository (or run <code>npx vercel</code>).</li>
              <li>Import the repository in Vercel.</li>
              <li>Add the environment variables above in Vercel settings.</li>
              <li>Click Deploy — Next.js API routes & frontend build automatically.</li>
            </ol>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
