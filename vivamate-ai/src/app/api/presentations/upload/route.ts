import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import {
  extractKeyTopics,
  parseUploadedDocument,
  sanitizeFileName,
  splitIntoSections,
} from "@/lib/upload/parser";
import { safeId } from "@/lib/utils";
import type { Presentation } from "@/types";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const PasteSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  text: z.string().trim().min(30, "Please provide at least 30 characters of content.").max(120_000),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const contentType = req.headers.get("content-type") || "";
    let presentation: Presentation;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const rawTitle = String(formData.get("title") || "").trim();

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No file provided." }, { status: 400 });
      }
      if (file.size === 0) {
        return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "File exceeds the 10 MB size limit." }, { status: 400 });
      }

      const safeName = sanitizeFileName(file.name);
      const buffer = Buffer.from(await file.arrayBuffer());
      const parsed = await parseUploadedDocument(buffer, safeName);

      presentation = {
        id: safeId("pres"),
        userId: session.userId,
        title: rawTitle || safeName.replace(/\.[^.]+$/, "").replace(/_/g, " "),
        fileName: safeName,
        fileType: parsed.fileType,
        fileSize: file.size,
        pageCount: parsed.pageCount,
        extractedText: parsed.text.slice(0, 100_000),
        sections: parsed.sections,
        keyTopics: parsed.keyTopics,
        createdAt: new Date().toISOString(),
      };
    } else {
      const body = await req.json();
      const parsed = PasteSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid text input." },
          { status: 400 }
        );
      }

      const text = parsed.data.text;
      const sections = splitIntoSections(text);
      const keyTopics = extractKeyTopics(text);

      presentation = {
        id: safeId("pres"),
        userId: session.userId,
        title: parsed.data.title || sections[0]?.title || "Pasted Study Notes",
        fileName: "pasted-notes.txt",
        fileType: "text",
        fileSize: Buffer.byteLength(text, "utf8"),
        pageCount: Math.max(1, sections.length),
        extractedText: text,
        sections,
        keyTopics,
        createdAt: new Date().toISOString(),
      };
    }

    await db.createPresentation(presentation);
    return NextResponse.json({ presentation }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process document." },
      { status: 400 }
    );
  }
}
