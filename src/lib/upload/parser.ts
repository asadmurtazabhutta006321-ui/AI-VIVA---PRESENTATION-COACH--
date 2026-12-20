import mammoth from "mammoth";
import type { PresentationSection } from "@/types";

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "between", "could", "during", "first",
  "from", "have", "having", "into", "more", "most", "other", "over", "same", "should",
  "since", "slide", "slides", "some", "such", "than", "that", "their", "them", "then",
  "there", "these", "they", "this", "those", "through", "under", "very", "what", "when",
  "where", "which", "while", "with", "would", "your", "also", "been", "being", "both",
  "each", "make", "many", "only", "part", "used", "using", "will", "page", "section",
]);

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export function extractKeyTopics(text: string, max = 8): string[] {
  const headingMatches = [...text.matchAll(/^(?:slide\s*\d+\s*[:.-]?|#+)\s*(.+)$/gim)]
    .map((m) => m[1].trim().replace(/[:.]+$/, ""))
    .filter((h) => h.length >= 3 && h.length <= 60);

  if (headingMatches.length >= 3) {
    return Array.from(new Set(headingMatches)).slice(0, max);
  }

  const freq = new Map<string, number>();
  const words = text.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [];
  for (const w of words) {
    if (STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
}

export function splitIntoSections(rawText: string): PresentationSection[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  // 1) Try explicit "Slide X" or Markdown heading markers
  const slideSplit = normalized.split(/(?=^(?:slide\s+\d+\s*[:.\-]|#{1,3}\s+))/gim).map((s) => s.trim()).filter(Boolean);
  if (slideSplit.length >= 2) {
    return slideSplit.slice(0, 30).map((chunk, idx) => {
      const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
      const firstLine = (lines[0] || `Section ${idx + 1}`).replace(/^#+\s*/, "").slice(0, 80);
      const body = lines.slice(1).join("\n").trim() || chunk;
      return { index: idx, title: firstLine, content: body };
    });
  }

  // 2) Try page breaks
  const pageSplit = normalized.split(/\f+/).map((s) => s.trim()).filter((s) => s.length > 20);
  if (pageSplit.length >= 2) {
    return pageSplit.slice(0, 30).map((chunk, idx) => {
      const firstLine = (chunk.split("\n")[0] || `Page ${idx + 1}`).trim().slice(0, 75);
      return { index: idx, title: firstLine, content: chunk };
    });
  }

  // 3) Group paragraphs into logical chunks (~600 chars each)
  const paragraphs = normalized.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
  const sections: PresentationSection[] = [];
  let buffer = "";

  for (const para of paragraphs) {
    if (buffer.length + para.length > 850 && buffer.length > 180) {
      const firstLine = buffer.split("\n")[0].trim().slice(0, 70);
      sections.push({
        index: sections.length,
        title: firstLine || `Section ${sections.length + 1}`,
        content: buffer.trim(),
      });
      buffer = para;
    } else {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    }
  }
  if (buffer.trim()) {
    const firstLine = buffer.split("\n")[0].trim().slice(0, 70);
    sections.push({
      index: sections.length,
      title: firstLine || `Section ${sections.length + 1}`,
      content: buffer.trim(),
    });
  }

  return sections.slice(0, 30);
}

export async function parseUploadedDocument(
  buffer: Buffer,
  fileName: string
): Promise<{
  fileType: "pdf" | "docx" | "txt";
  text: string;
  pageCount: number;
  sections: PresentationSection[];
  keyTopics: string[];
}> {
  const lower = fileName.toLowerCase();
  let text = "";
  let pageCount = 1;
  let fileType: "pdf" | "docx" | "txt" = "txt";

  if (lower.endsWith(".pdf")) {
    fileType = "pdf";
    const { extractText, getDocumentProxy } = await import("unpdf");
    const uint8 = new Uint8Array(buffer);
    const pdf = await getDocumentProxy(uint8);
    pageCount = pdf.numPages || 1;
    const result = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(result.text) ? result.text : [String(result.text || "")];
    text = pages.map((p, i) => `Slide ${i + 1}\n${p.trim()}`).join("\n\n");
  } else if (lower.endsWith(".docx")) {
    fileType = "docx";
    const result = await mammoth.extractRawText({ buffer });
    text = result.value || "";
    pageCount = Math.max(1, Math.ceil(text.length / 1800));
  } else if (lower.endsWith(".txt")) {
    fileType = "txt";
    text = buffer.toString("utf8");
    pageCount = Math.max(1, Math.ceil(text.length / 1800));
  } else {
    throw new Error("Unsupported file format. Please upload PDF, DOCX, or TXT.");
  }

  const cleanText = text.trim();
  if (cleanText.length < 15) {
    throw new Error(
      "Could not extract readable text from this file. Scanned image-only PDFs are not supported without OCR."
    );
  }

  const sections = splitIntoSections(cleanText);
  const keyTopics = extractKeyTopics(cleanText);
  return {
    fileType,
    text: cleanText,
    pageCount: Math.max(pageCount, sections.length || 1),
    sections,
    keyTopics,
  };
}
