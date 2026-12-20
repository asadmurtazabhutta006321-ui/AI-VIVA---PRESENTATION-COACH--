import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/crypto";
import { db } from "@/lib/db/store";

const Schema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reset request." },
        { status: 400 }
      );
    }

    const user = await db.findUserByResetToken(parsed.data.token);
    if (!user || !user.resetTokenExpiresAt) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    if (new Date(user.resetTokenExpiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: "This reset link has expired." }, { status: 400 });
    }

    await db.updateUser(user.id, {
      passwordHash: hashPassword(parsed.data.password),
      resetToken: null,
      resetTokenExpiresAt: null,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "Could not reset password." }, { status: 500 });
  }
}
