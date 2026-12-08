-- ============================================================================
-- Migration: 20261207000002_notice_board_audience_targeting.sql
-- Purpose:
--   Upgrade public.notices to support multi-group audience targeting
--   ('all', 'teachers', 'students', 'staff'), optional scheduling (`publish_at`),
--   optional expiration (`expires_at`), strict System Admin write permissions,
--   and role-filtered read-only RLS policies for Teachers, Students, and Staff.
-- ============================================================================

-- 1. Ensure public.notices exists and add audience targeting + scheduling columns
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) > 0),
  content TEXT NOT NULL CHECK (char_length(btrim(content)) > 0),
  category TEXT NOT NULL DEFAULT 'general'
    CHECK (category IN ('general', 'academic', 'exam', 'event', 'urgent')),
  target_audiences TEXT[] NOT NULL DEFAULT ARRAY['all']::TEXT[],
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  publish_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notices
  ALTER COLUMN author_id DROP NOT NULL;

ALTER TABLE public.notices
  ADD COLUMN IF NOT EXISTS target_audiences TEXT[] NOT NULL DEFAULT ARRAY['all']::TEXT[];

ALTER TABLE public.notices
  ADD COLUMN IF NOT EXISTS publish_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.notices
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'notices_target_audiences_valid_check'
      AND conrelid = 'public.notices'::regclass
  ) THEN
    ALTER TABLE public.notices
      ADD CONSTRAINT notices_target_audiences_valid_check
      CHECK (
        cardinality(target_audiences) > 0
        AND target_audiences <@ ARRAY['all', 'teachers', 'students', 'staff']::TEXT[]
      );
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'notices_expiration_after_publish_check'
      AND conrelid = 'public.notices'::regclass
  ) THEN
    ALTER TABLE public.notices
      ADD CONSTRAINT notices_expiration_after_publish_check
      CHECK (expires_at IS NULL OR expires_at >= publish_at);
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_notices_target_audiences_gin
  ON public.notices USING GIN (target_audiences);

CREATE INDEX IF NOT EXISTS idx_notices_school_schedule
  ON public.notices (school_id, publish_at DESC, expires_at);

-- 2. Audience Mapping Helper Functions (auth.uid()-based, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.comm_is_school_admin(p_school_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT p_school_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND (
          lower(COALESCE(p.role, '')) IN ('super_admin', 'superadmin')
          OR (
            p.school_id = p_school_id
            AND lower(COALESCE(p.role, '')) IN ('school_admin', 'system_admin', 'admin', 'administrator')
          )
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.comm_user_audience_group()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(COALESCE(p.role, '')) IN ('teacher', 'instructor', 'lecturer') THEN 'teachers'
    WHEN lower(COALESCE(p.role, '')) = 'student' THEN 'students'
    WHEN lower(COALESCE(p.role, '')) IN (
      'staff',
      'non_teaching_staff',
      'registrar',
      'academic_affairs_officer',
      'admissions_officer',
      'finance_officer',
      'bursar',
      'accountant',
      'librarian',
      'hostel_officer',
      'hr_officer',
      'auditor',
      'academic_advisor',
      'advisor',
      'dean',
      'head_of_department',
      'vice_chancellor'
    ) THEN 'staff'
    ELSE 'staff'
  END
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

-- 3. Strict Role-Based & Audience-Filtered RLS Policies on public.notices
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "School members read school notices" ON public.notices;
CREATE POLICY "School members read school notices"
  ON public.notices
  FOR SELECT
  TO authenticated
  USING (
    public.comm_is_super_admin()
    OR public.comm_is_school_admin(school_id)
    OR (
      school_id = public.comm_user_school_id()
      AND publish_at <= NOW()
      AND (expires_at IS NULL OR expires_at >= NOW())
      AND (
        'all' = ANY(target_audiences)
        OR public.comm_user_audience_group() = ANY(target_audiences)
      )
    )
  );

DROP POLICY IF EXISTS "School admins insert notices" ON public.notices;
CREATE POLICY "School admins insert notices"
  ON public.notices
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (author_id IS NULL OR author_id = auth.uid())
    AND public.comm_is_school_admin(school_id)
  );

DROP POLICY IF EXISTS "School admins update own school notices" ON public.notices;
CREATE POLICY "School admins update own school notices"
  ON public.notices
  FOR UPDATE
  TO authenticated
  USING (public.comm_is_school_admin(school_id))
  WITH CHECK (public.comm_is_school_admin(school_id));

DROP POLICY IF EXISTS "School admins delete own school notices" ON public.notices;
CREATE POLICY "School admins delete own school notices"
  ON public.notices
  FOR DELETE
  TO authenticated
  USING (public.comm_is_school_admin(school_id));

-- 4. Keep Supabase Realtime enabled for live notice updates
ALTER TABLE public.notices REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notices'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
    END IF;
  END IF;
END
$$;
