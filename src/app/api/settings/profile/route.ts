import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/crypto";
import { db, sanitizeUser } from "@/lib/db/store";

const Schema = z.object({
  name: z.string().trim().min(2).max(80),
  university: z.string().trim().max(120).optional().default(""),
  department: z.string().trim().max(120).optional().default(""),
  preferredLanguage: z.enum(["en", "roman-urdu"]),
  theme: z.enum(["dark", "light"]),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  const updated = await db.updateUser(session.userId, parsed.data);
  if (!updated) return NextResponse.json({ error: "User not found." }, { status: 404 });
  return NextResponse.json({ user: sanitizeUser(updated) });
}
