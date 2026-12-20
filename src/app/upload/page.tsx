"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Mic,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageLoader } from "@/components/ui/common";
import { useToast } from "@/components/providers/toast-provider";
import { formatDate } from "@/lib/utils";
import type { Presentation } from "@/types";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = [".pdf", ".docx", ".txt"];

export default function UploadPage() {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"file" | "paste">("file");
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [activeDoc, setActiveDoc] = useState<Presentation | null>(null);

  const loadPresentations = useCallback(async () => {
    try {
      const res = await fetch("/api/presentations", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPresentations(data.presentations || []);
      }
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadPresentations();
  }, [loadPresentations]);

  const validateFile = (file: File): string | null => {
    const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return "Unsupported format. Please upload PDF, DOCX, or TXT files only.";
    }
    if (file.size > MAX_BYTES) {
      return "File exceeds 10 MB limit.";
    }
    if (file.size === 0) {
      return "File is empty.";
    }
    return null;
  };

  const handleFileChosen = (file: File) => {
    const err = validateFile(file);
    if (err) {
      setError(err);
      setSelectedFile(null);
      return;
    }
    setError("");
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    setError("");
    if (mode === "file" && !selectedFile) {
      setError("Please select a PDF, DOCX, or TXT file first.");
      return;
    }
    if (mode === "paste" && pasteText.trim().length < 30) {
      setError("Please paste at least 30 characters of presentation content.");
      return;
    }

    setUploading(true);
    setProgress(22);

    try {
      const timer = setInterval(() => {
        setProgress((p) => (p < 85 ? p + 12 : p));
      }, 280);

      let res: Response;
      if (mode === "file" && selectedFile) {
        const form = new FormData();
        form.append("file", selectedFile);
        form.append("title", selectedFile.name.replace(/\.[^.]+$/, ""));
        res = await fetch("/api/presentations/upload", { method: "POST", body: form });
      } else {
        res = await fetch("/api/presentations/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: pasteTitle.trim() || "Pasted Study Notes",
            text: pasteText.trim(),
          }),
        });
      }

      clearInterval(timer);
      setProgress(100);

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }

      toast("Presentation processed & saved!", "success");
      setActiveDoc(data.presentation);
      setSelectedFile(null);
      setPasteTitle("");
      setPasteText("");
      await loadPresentations();
    } catch {
      setError("Network error while uploading. Please try again.");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 350);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/presentations/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Presentation deleted.", "info");
      if (activeDoc?.id === id) setActiveDoc(null);
      setPresentations((prev) => prev.filter((p) => p.id !== id));
    } else {
      toast("Failed to delete presentation.", "error");
    }
  };

  return (
    <AppShell
      title="Presentation Upload"
      subtitle="Upload PDF, DOCX, TXT slides or paste text to extract sections and key topics."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload panel */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap gap-2 mb-5">
              <button
                onClick={() => {
                  setMode("file");
                  setError("");
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  mode === "file"
                    ? "brand-gradient text-white shadow-lg shadow-[#7957FF]/25"
                    : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <FileUp className="h-4 w-4" />
                Upload File (PDF / DOCX / TXT)
              </button>
              <button
                onClick={() => {
                  setMode("paste");
                  setError("");
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  mode === "paste"
                    ? "brand-gradient text-white shadow-lg shadow-[#7957FF]/25"
                    : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <ClipboardPaste className="h-4 w-4" />
                Paste Text / Outline
              </button>
            </div>

            {mode === "file" ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileChosen(file);
                }}
                onClick={() => inputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
                  dragging
                    ? "border-[#39D9FF] bg-[#39D9FF]/10"
                    : "border-[var(--border-subtle)] bg-[var(--bg-muted)] hover:border-[#7957FF]/60"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileChosen(file);
                  }}
                />
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7957FF]/15 text-[#39D9FF]">
                  <UploadCloud className="h-7 w-7" />
                </div>
                {selectedFile ? (
                  <div className="space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Click to change file
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Drag & drop your presentation here, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Supports PDF, DOCX, TXT · Max 10 MB
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="Presentation Title (e.g., Operating Systems — Deadlocks)"
                  className="vm-input px-4 py-2.5 text-sm"
                />
                <textarea
                  rows={8}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={"Slide 1: Introduction to Deadlocks\nA deadlock occurs when...\n\nSlide 2: Coffman Conditions\n1. Mutual Exclusion\n2. Hold and Wait..."}
                  className="vm-input px-4 py-3 text-sm leading-relaxed resize-y"
                />
                <p className="text-[11px] text-[var(--text-muted)]">
                  Tip: Separate slides with &ldquo;Slide 1:&rdquo;, headings, or blank lines for automatic sectioning.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-400">
                {error}
              </div>
            )}

            {uploading && (
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Extracting text & identifying topics...</span>
                  <span className="font-mono">{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full brand-gradient transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="btn-primary mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold cursor-pointer"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {uploading ? "Processing Document..." : "Upload & Extract Content"}
            </button>
          </div>

          {/* Extracted Document Preview */}
          {activeDoc && (
            <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-5 border border-[var(--border-glow)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#39D9FF]">
                    Document Processed
                  </span>
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {activeDoc.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {activeDoc.fileName} · {activeDoc.pageCount} pages/sections ·{" "}
                    {activeDoc.extractedText.split(/\s+/).filter(Boolean).length} words
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/explainer?presentationId=${activeDoc.id}`}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Generate Explanation
                  </Link>
                  <Link
                    href={`/viva?presentationId=${activeDoc.id}`}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    Practice Viva
                  </Link>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">
                  Extracted Key Topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeDoc.keyTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-[#7957FF]/30 bg-[#7957FF]/12 px-3 py-1 text-xs font-medium text-[#B9A7FF]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#39D9FF]" />
                  Slide / Section Breakdown ({activeDoc.sections.length})
                </p>
                <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                  {activeDoc.sections.map((sec) => (
                    <div
                      key={sec.index}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3.5"
                    >
                      <p className="text-xs font-bold text-[#39D9FF]">
                        Section {sec.index + 1}: {sec.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-4">
                        {sec.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Saved Presentations Library */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Your Library ({presentations.length})
            </h2>
          </div>

          {loadingList ? (
            <PageLoader label="Loading library..." />
          ) : presentations.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No presentations uploaded yet"
              description="Upload a PDF, DOCX, TXT deck or paste your study notes to organize slides and launch AI coaching."
            />
          ) : (
            <div className="space-y-3">
              {presentations.map((p) => {
                const selected = activeDoc?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`glass-card rounded-2xl p-4 transition cursor-pointer ${
                      selected ? "border-[var(--border-glow)] ring-1 ring-[#39D9FF]/30" : "hover:border-[var(--border-glow)]"
                    }`}
                    onClick={() => setActiveDoc(p)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7957FF]/15 text-[#B9A7FF] uppercase text-[10px] font-bold">
                          {p.fileType}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {p.title}
                          </h3>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {p.sections.length} sections · {formatDate(p.createdAt)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(p.id);
                        }}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 transition cursor-pointer"
                        aria-label="Delete presentation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/explainer?presentationId=${p.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-medium text-[#39D9FF] hover:border-[#39D9FF]/40"
                      >
                        Explain Slides
                      </Link>
                      <Link
                        href={`/viva?presentationId=${p.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-medium text-[#B9A7FF] hover:border-[#7957FF]/40"
                      >
                        Start Viva
                      </Link>
                      <Link
                        href={`/questions?presentationId=${p.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Questions
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
