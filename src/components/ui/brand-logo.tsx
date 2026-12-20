import React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showSubtitle?: boolean;
  compact?: boolean;
}

export function BrandLogo({ className, showSubtitle = false, compact = false }: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl brand-gradient shadow-lg shadow-[#7957FF]/30">
        <Sparkles className="h-4.5 w-4.5 text-white" />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#39D9FF] ring-2 ring-[#10152B]" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
            VivaMate <span className="text-[#39D9FF]">AI</span>
          </span>
          {showSubtitle && (
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Presentation & Viva Coach
            </span>
          )}
        </div>
      )}
    </div>
  );
}
