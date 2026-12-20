-- =====================================================================
-- VivaMate AI — Supabase / PostgreSQL Database Schema
-- Run this SQL in your Supabase project: SQL Editor -> New Query -> Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- Users table (app-managed accounts with scrypt password hashes)
create table if not exists public.vm_users (
  id text primary key,
  email text unique not null,
  name text not null,
  password_hash text not null,
  university text default '',
  department text default '',
  preferred_language text not null default 'roman-urdu',
  theme text not null default 'dark',
  reset_token text,
  reset_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Uploaded presentations & extracted slide sections
create table if not exists public.vm_presentations (
  id text primary key,
  user_id text not null references public.vm_users(id) on delete cascade,
  title text not null,
  file_name text not null,
  file_type text not null,
  file_size integer not null default 0,
  page_count integer not null default 1,
  extracted_text text not null,
  sections jsonb not null default '[]'::jsonb,
  key_topics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_vm_presentations_user on public.vm_presentations(user_id, created_at desc);

-- AI Topic Explanations (English & Roman Urdu)
create table if not exists public.vm_explanations (
  id text primary key,
  user_id text not null references public.vm_users(id) on delete cascade,
  presentation_id text not null,
  presentation_title text not null,
  section_index integer not null default 0,
  language text not null,
  mode text not null default 'standard',
  topic_name text not null,
  simple_definition text not null,
  detailed_explanation text not null,
  important_key_points jsonb not null default '[]'::jsonb,
  real_life_example text not null,
  important_terminology jsonb not null default '[]'::jsonb,
  possible_teacher_questions jsonb not null default '[]'::jsonb,
  short_revision_notes text not null,
  provider text not null default 'demo',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_vm_explanations_user on public.vm_explanations(user_id, created_at desc);

-- AI Viva Practice Sessions
create table if not exists public.vm_viva_sessions (
  id text primary key,
  user_id text not null references public.vm_users(id) on delete cascade,
  presentation_id text,
  topic text not null,
  difficulty text not null,
  question_count integer not null,
  language text not null,
  status text not null default 'in-progress',
  current_index integer not null default 0,
  questions jsonb not null default '[]'::jsonb,
  summary jsonb,
  average_score double precision not null default 0,
  provider text not null default 'demo',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_vm_viva_user on public.vm_viva_sessions(user_id, created_at desc);

-- Refined Answers / 30-Second Pitches
create table if not exists public.vm_refined_answers (
  id text primary key,
  user_id text not null references public.vm_users(id) on delete cascade,
  presentation_id text,
  question_context text,
  original_answer text not null,
  action text not null default 'default',
  professional_english text not null,
  simple_roman_urdu text not null,
  thirty_second_pitch text not null,
  detailed_answer text not null,
  important_keywords jsonb not null default '[]'::jsonb,
  external_fact_note text,
  provider text not null default 'demo',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_vm_refined_user on public.vm_refined_answers(user_id, created_at desc);

-- Independent Generated Question Banks
create table if not exists public.vm_question_sets (
  id text primary key,
  user_id text not null references public.vm_users(id) on delete cascade,
  presentation_id text,
  topic text not null,
  language text not null,
  questions jsonb not null default '[]'::jsonb,
  provider text not null default 'demo',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_vm_qsets_user on public.vm_question_sets(user_id, created_at desc);

-- Row Level Security: enable on all tables.
-- Server routes use SUPABASE_SERVICE_ROLE_KEY strictly on the backend after verifying session cookies.
alter table public.vm_users enable row level security;
alter table public.vm_presentations enable row level security;
alter table public.vm_explanations enable row level security;
alter table public.vm_viva_sessions enable row level security;
alter table public.vm_refined_answers enable row level security;
alter table public.vm_question_sets enable row level security;
