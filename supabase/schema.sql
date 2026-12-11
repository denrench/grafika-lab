-- ==========================================================================
-- GRAFIX LAB — SUPABASE POSTGRESQL DATABASE SCHEMA (supabase/schema.sql)
-- Paste into Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==========================================================================

-- 1. USERS (Students & Teachers — passwords stored as salted SHA-256 hashes only)
CREATE TABLE IF NOT EXISTS public.grafix_users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT 'Алматинский Многопрофильный Колледж',
  position TEXT DEFAULT 'Преподаватель',
  subject TEXT DEFAULT 'Инженерная графика',
  group_name TEXT DEFAULT 'Без группы',
  group_id TEXT,
  teacher_id TEXT,
  join_code TEXT DEFAULT '',
  language TEXT DEFAULT 'ru',
  progress_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TEXT NOT NULL,
  last_activity TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_grafix_users_email ON public.grafix_users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_grafix_users_fullname ON public.grafix_users (LOWER(full_name));
CREATE INDEX IF NOT EXISTS idx_grafix_users_teacher ON public.grafix_users (teacher_id);
CREATE INDEX IF NOT EXISTS idx_grafix_users_group ON public.grafix_users (group_id);

-- 2. GROUPS (Owned by a specific teacher, with globally unique invite_code)
CREATE TABLE IF NOT EXISTS public.grafix_groups (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES public.grafix_users(id) ON DELETE CASCADE,
  teacher_name TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  course TEXT NOT NULL DEFAULT 'Инженерная графика',
  max_members INTEGER NOT NULL DEFAULT 30,
  invite_code TEXT UNIQUE NOT NULL,
  code_active BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_grafix_groups_teacher ON public.grafix_groups (teacher_id);
CREATE INDEX IF NOT EXISTS idx_grafix_groups_code ON public.grafix_groups (UPPER(invite_code));

-- 3. SESSIONS (Persistent login tokens; invalidated on logout & password reset)
CREATE TABLE IF NOT EXISTS public.grafix_sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.grafix_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_grafix_sessions_user ON public.grafix_sessions (user_id);

-- 4. SUBMISSIONS (Student homework / drafting works for Teacher Review)
CREATE TABLE IF NOT EXISTS public.grafix_submissions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.grafix_users(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL DEFAULT '',
  group_id TEXT,
  teacher_id TEXT,
  task_title TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_review',
  grade INTEGER,
  teacher_comment TEXT DEFAULT '',
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TEXT NOT NULL,
  graded_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_grafix_submissions_teacher ON public.grafix_submissions (teacher_id);
CREATE INDEX IF NOT EXISTS idx_grafix_submissions_student ON public.grafix_submissions (student_id);

-- 5. ELECTRONIC JOURNAL (Grades by student & date)
CREATE TABLE IF NOT EXISTS public.grafix_journal (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES public.grafix_users(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES public.grafix_users(id) ON DELETE CASCADE,
  group_id TEXT,
  entry_date TEXT NOT NULL,
  grade INTEGER,
  topic TEXT DEFAULT '',
  comment TEXT DEFAULT '',
  history_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (teacher_id, student_id, entry_date)
);

CREATE INDEX IF NOT EXISTS idx_grafix_journal_teacher ON public.grafix_journal (teacher_id);

-- 6. GRANTS & ROW LEVEL SECURITY (Allow anon REST API access for static GitHub Pages client)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.grafix_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grafix_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grafix_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grafix_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grafix_journal ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "grafix_users_all" ON public.grafix_users;
CREATE POLICY "grafix_users_all" ON public.grafix_users FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "grafix_groups_all" ON public.grafix_groups;
CREATE POLICY "grafix_groups_all" ON public.grafix_groups FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "grafix_sessions_all" ON public.grafix_sessions;
CREATE POLICY "grafix_sessions_all" ON public.grafix_sessions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "grafix_submissions_all" ON public.grafix_submissions;
CREATE POLICY "grafix_submissions_all" ON public.grafix_submissions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "grafix_journal_all" ON public.grafix_journal;
CREATE POLICY "grafix_journal_all" ON public.grafix_journal FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
