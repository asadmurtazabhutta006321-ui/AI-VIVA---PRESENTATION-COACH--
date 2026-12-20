import { NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie, verifyPassword } from "@/lib/auth/crypto";
import { db, sanitizeUser } from "@/lib/db/store";

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter valid email and password." }, { status: 400 });
    }

    const user = await db.findUserByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const res = NextResponse.json({ user: sanitizeUser(user) });
    attachSessionCookie(res, user.id, user.email);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
