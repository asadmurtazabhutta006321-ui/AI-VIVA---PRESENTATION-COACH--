import { NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie, hashPassword } from "@/lib/auth/crypto";
import { db, sanitizeUser } from "@/lib/db/store";
import { safeId } from "@/lib/utils";

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  university: z.string().trim().max(120).optional().default(""),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const created = await db.createUser({
      id: safeId("usr"),
      email,
      name: parsed.data.name,
      passwordHash: hashPassword(parsed.data.password),
      university: parsed.data.university,
      department: "",
      preferredLanguage: "roman-urdu",
      theme: "dark",
      createdAt: now,
      updatedAt: now,
    });

    const res = NextResponse.json({ user: sanitizeUser(created) }, { status: 201 });
    attachSessionCookie(res, created.id, created.email);
    return res;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
