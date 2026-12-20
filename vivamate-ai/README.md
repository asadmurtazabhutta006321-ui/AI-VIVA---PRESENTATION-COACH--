# VivaMate AI – Your Smart Presentation & Viva Coach

A complete, full-stack, AI-powered web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Recharts**, **Supabase PostgreSQL** (with automatic local persistent JSON fallback for development), and a reusable **Gemini / OpenAI** AI service layer.

---

## Core Features

1. **Animated SaaS Landing Page (`/`)** — Deep Midnight Navy + Electric Violet + Neon Cyan futuristic theme, Dark/Light mode toggle, glowing AI orb, floating presentation & question cards, interactive demo switcher, sample testimonials (clearly labeled), FAQ accordion, reduced-motion accessibility.
2. **Authentication (`/login`, `/signup`, `/forgot-password`, `/reset-password`)** — Scrypt password hashing, HMAC-SHA256 signed HTTP-only session cookies, route protection middleware, optional Supabase Google OAuth.
3. **Student Dashboard (`/dashboard`)** — Real database KPIs, 5 quick actions, Recharts learning progress chart, recent activity timeline.
4. **Presentation Upload (`/upload`)** — Drag & drop **PDF**, **DOCX**, **TXT** (up to 10 MB) + pasted text, automatic slide/section chunking, key topic extraction, document preview, and library management.
5. **AI Presentation Explainer (`/explainer`)** — Structured 8-part explanations in **Simple English** and **Natural Roman Urdu (not Hindi)**, with Explain Again, Simplify More, Next/Previous Topic, and Copy Notes.
6. **AI Viva Simulator (`/viva`)** — Strict-but-supportive university examiner mode. Easy/Medium/Hard/Expert difficulty, 5/10/15/20 questions, no spoilers before submission, 5-criteria rubric scoring out of 10, full end-of-session performance report.
7. **AI Answer Refiner – 30 Second Pitch (`/refiner`)** — Side-by-side transformation into Professional English, Simple Roman Urdu, 30-second speaking pitch, detailed answer, keywords, plus 5 quick adjustment actions.
8. **AI Question Bank Generator (`/questions`)** — Basic, Conceptual, Technical, Tricky Teacher, Critical Thinking, and Real-World Application questions with expected points, optional model answers, and individual practice grading.
9. **Study History (`/history`)** — Searchable, filterable tabs for Presentations, Explanations, Viva Sessions, Improved Answers, and Performance Reports.
10. **Performance Analytics (`/analytics`)** — Live Recharts visualizations for viva score trends, weekly practice activity, topic-wise performance, strengths & weaknesses.
11. **Settings & Profile (`/settings`)** — Edit profile, change password, language/theme preferences, JSON data export, clear data, logout.
12. **API & DB Setup Guide (`/setup`)** — Live connection diagnostics and setup instructions.

---

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

> **Demo Mode Transparency:** If neither `GEMINI_API_KEY` nor `OPENAI_API_KEY` is configured, VivaMate AI runs in clearly labeled **Demo Mode** using structured sample responses derived from your input. It never pretends live AI processing is active.

---

## Environment Variables (`.env.local`)

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Random 32+ character string for signing session cookies |
| `GEMINI_API_KEY` | Google Gemini API key (recommended) |
| `GEMINI_MODEL` | Default: `gemini-2.0-flash` |
| `OPENAI_API_KEY` | Optional OpenAI API key alternative |
| `OPENAI_MODEL` | Default: `gpt-4o-mini` |
| `AI_PROVIDER` | Optional override: `gemini` or `openai` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (required for Vercel/cloud persistence) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only!) |
| `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH` | Set `true` after enabling Google OAuth in Supabase |

---

## Supabase Database Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**.
3. Copy and run the full contents of [`supabase/schema.sql`](./supabase/schema.sql).
4. Add your Supabase URL, anon key, and service role key to `.env.local` (or Vercel Environment Variables).

---

## Deploying to Vercel

1. Push this project to GitHub (or install Vercel CLI and run `npx vercel`).
2. Import the repository in [vercel.com](https://vercel.com).
3. Add the environment variables from `.env.example` (strongly recommended: `SESSION_SECRET`, `GEMINI_API_KEY` or `OPENAI_API_KEY`, and Supabase keys).
4. Deploy. All Next.js frontend pages and API routes build and deploy together automatically.

---

## Security Highlights

- Secret API keys and database service keys live exclusively on the server.
- Passwords hashed with `crypto.scryptSync` + per-user random salt and verified with `crypto.timingSafeEqual`.
- HTTP-only, `SameSite=Lax` signed session cookies.
- Edge middleware protects all student workspace routes.
- Input validation via `zod` on every API endpoint.
- Upload file extension, emptiness, and 10 MB size checks + filename sanitization.
- Per-user sliding-window rate limiting on all AI endpoints.
