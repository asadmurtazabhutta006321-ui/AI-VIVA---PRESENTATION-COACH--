"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Cpu, Database, Settings2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

export function StatusBanner() {
  const { status } = useAuth();
  if (!status) return null;
  if (status.aiConfigured && status.databaseMode === "supabase") return null;

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-[var(--text-primary)]">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div className="space-y-0.5">
          <p className="font-semibold text-amber-700 dark:text-amber-300">
            {!status.aiConfigured ? "Demo Mode Active — No Live AI Key Configured" : "Local Storage Mode Active"}
          </p>
          <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
            {!status.aiConfigured && (
              <span className="inline-flex items-center gap-1 mr-3">
                <Cpu className="h-3.5 w-3.5 text-amber-400" />
                Sample AI responses generated from your text (not live Gemini/OpenAI).
              </span>
            )}
            {status.databaseMode === "local" && (
              <span className="inline-flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-[#39D9FF]" />
                Data saved locally in <code>.data/vivamate-db.json</code>. Connect Supabase for cloud sync.
              </span>
            )}
          </p>
        </div>
      </div>
      <Link
        href="/setup"
        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/20 transition"
      >
        <Settings2 className="h-3.5 w-3.5" />
        Configure Live Keys
      </Link>
    </div>
  );
}

export function DemoBadge({ isDemo, provider }: { isDemo?: boolean; provider?: string }) {
  if (!isDemo && provider !== "demo") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
        Live AI · {provider === "openai" ? "OpenAI" : "Gemini"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-400">
      Demo Sample Mode
    </span>
  );
}
