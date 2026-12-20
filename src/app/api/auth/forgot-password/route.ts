import { NextResponse } from "next/server";
import { z } from "zod";
import { generateResetToken } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";
import { isSupabaseConfigured } from "@/lib/env";

const Schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const user = await db.findUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json({ ok: true });
    }

    const token = generateResetToken();
    const expires = new Date(Date.now() + 1000 * 60 * 30).toISOString(); // 30 mins
    await db.updateUser(user.id, { resetToken: token, resetTokenExpiresAt: expires });

    // In local mode without an SMTP provider, return resetPath so user can test flow directly.
    if (!isSupabaseConfigured() || process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        ok: true,
        resetPath: `/reset-password?token=${token}`,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Could not process password reset." }, { status: 500 });
  }
}
