-- ============================================================================
-- Migration: 20261207000001_three_tier_communication_system.sql
-- Purpose:
--   Three-tier multi-tenant communication system:
--     1. Student-to-Student Real-Time 1-on-1 Chat (conversations, conversation_participants, messages)
--     2. School Admin Notices & Live Announcements (notices)
--     3. Super Admin Resend Broadcast Opt-Out Support (profiles.unsubscribed)
--   Idempotent & additive on top of existing Erudian360 tables.
-- ============================================================================

-- 1. Ensure schools & profiles exist and add unsubscribed flag
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  full_name TEXT,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'student',
  unsubscribed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS unsubscribed BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_profiles_role_unsubscribed
  ON public.profiles (role, unsubscribed)
  WHERE email IS NOT NULL;

-- 2. Harden on_auth_user_created trigger function (preserves existing Erudian metadata)
CREATE OR REPLACE FUNCTION public.try_parse_uuid(input_text TEXT)
RETURNS UUID
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF input_text IS NULL OR btrim(input_text) = '' THEN
    RETURN NULL;
  END IF;
  IF btrim(input_text) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN btrim(input_text)::uuid;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_school_id UUID;
  v_role TEXT;
  v_full_name TEXT;
BEGIN
  v_school_id := COALESCE(
    public.try_parse_uuid(NEW.raw_app_meta_data->>'school_id'),
    public.try_parse_uuid(NEW.raw_user_meta_data->>'school_id'),
    public.try_parse_uuid(NEW.raw_app_meta_data->>'university_id'),
    public.try_parse_uuid(NEW.raw_user_meta_data->>'university_id')
  );

  IF v_school_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.schools s WHERE s.id = v_school_id
  ) THEN
    v_school_id := NULL;
  END IF;

  v_role := COALESCE(
    NULLIF(NEW.raw_app_meta_data->>'role', ''),
    NULLIF(NEW.raw_user_meta_data->>'role', ''),
    NULLIF(NEW.raw_user_meta_data->>'default_role', ''),
    'student'
  );

  v_full_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
    split_part(COALESCE(NEW.email, ''), '@', 1)
  );

  INSERT INTO public.profiles (
    id,
    school_id,
    full_name,
    email,
    role,
    unsubscribed,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    v_school_id,
    v_full_name,
    lower(NEW.email),
    v_role,
    COALESCE((NEW.raw_user_meta_data->>'unsubscribed')::boolean, false),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = COALESCE(EXCLUDED.email, public.profiles.email),
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
    role = COALESCE(NULLIF(EXCLUDED.role, ''), public.profiles.role),
    school_id = COALESCE(EXCLUDED.school_id, public.profiles.school_id),
    updated_at = NOW();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 3. Tier 1: Student-to-Student Direct Messaging Tables
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_school_updated
  ON public.conversations (school_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.conversation_participants (
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_conversation_participants_user_school
  ON public.conversation_participants (user_id, school_id);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(btrim(content)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
  ON public.messages (conversation_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_messages_school_id
  ON public.messages (school_id);

CREATE OR REPLACE FUNCTION public.bump_conversation_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.conversations
  SET updated_at = NOW()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_messages_bump_conversation ON public.messages;
CREATE TRIGGER trg_messages_bump_conversation
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.bump_conversation_updated_at();

-- 4. Tier 2: School Admin Notices / Announcements Table
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) > 0),
  content TEXT NOT NULL CHECK (char_length(btrim(content)) > 0),
  category TEXT NOT NULL DEFAULT 'general'
    CHECK (category IN ('general', 'academic', 'exam', 'event', 'urgent')),
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notices_school_pinned_created
  ON public.notices (school_id, is_pinned DESC, created_at DESC);

-- 5. Security-Definer RLS Helper Functions (auth.uid()-based, zero recursion)
CREATE OR REPLACE FUNCTION public.comm_user_school_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT p.school_id
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.comm_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT lower(COALESCE(p.role, ''))
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.comm_is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND lower(COALESCE(p.role, '')) IN ('super_admin', 'superadmin')
  );
$$;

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
        AND p.school_id = p_school_id
        AND lower(COALESCE(p.role, '')) IN ('school_admin', 'system_admin', 'admin', 'administrator')
    );
$$;

CREATE OR REPLACE FUNCTION public.comm_is_student_in_school(p_school_id UUID)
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
        AND p.school_id = p_school_id
        AND lower(COALESCE(p.role, '')) = 'student'
    );
$$;

CREATE OR REPLACE FUNCTION public.comm_is_participant(p_conversation_id UUID, p_school_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.conversation_participants cp
    WHERE cp.conversation_id = p_conversation_id
      AND cp.user_id = auth.uid()
      AND cp.school_id = p_school_id
  );
$$;

-- Atomic 1-on-1 DM starter RPC for students in the same school_id
CREATE OR REPLACE FUNCTION public.start_or_get_student_dm(p_peer_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_school_id UUID;
  v_peer_school_id UUID;
  v_peer_role TEXT;
  v_conv_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_peer_id IS NULL OR p_peer_id = v_uid THEN
    RAISE EXCEPTION 'Please select a valid classmate';
  END IF;

  SELECT p.school_id INTO v_school_id
  FROM public.profiles p
  WHERE p.id = v_uid
    AND lower(COALESCE(p.role, '')) = 'student'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'Only enrolled students can start peer conversations';
  END IF;

  SELECT p.school_id, lower(COALESCE(p.role, ''))
  INTO v_peer_school_id, v_peer_role
  FROM public.profiles p
  WHERE p.id = p_peer_id
  LIMIT 1;

  IF v_peer_school_id IS DISTINCT FROM v_school_id OR v_peer_role <> 'student' THEN
    RAISE EXCEPTION 'You can only message students from your own school';
  END IF;

  -- Check for existing 1-on-1 conversation between these two students in this school
  SELECT cp1.conversation_id INTO v_conv_id
  FROM public.conversation_participants cp1
  JOIN public.conversation_participants cp2
    ON cp1.conversation_id = cp2.conversation_id
  WHERE cp1.user_id = v_uid
    AND cp2.user_id = p_peer_id
    AND cp1.school_id = v_school_id
    AND cp2.school_id = v_school_id
    AND (
      SELECT count(*) FROM public.conversation_participants cp3
      WHERE cp3.conversation_id = cp1.conversation_id
    ) = 2
  LIMIT 1;

  IF v_conv_id IS NOT NULL THEN
    RETURN v_conv_id;
  END IF;

  INSERT INTO public.conversations (school_id)
  VALUES (v_school_id)
  RETURNING id INTO v_conv_id;

  INSERT INTO public.conversation_participants (conversation_id, user_id, school_id)
  VALUES
    (v_conv_id, v_uid, v_school_id),
    (v_conv_id, p_peer_id, v_school_id);

  RETURN v_conv_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.start_or_get_student_dm(UUID) TO authenticated;

-- 6. Enable RLS & Grants
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.conversations, public.conversation_participants, public.messages, public.notices TO service_role;
GRANT SELECT, INSERT ON public.conversations, public.conversation_participants, public.messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notices TO authenticated;

-- Conversations RLS
DROP POLICY IF EXISTS "Students read own school conversations" ON public.conversations;
CREATE POLICY "Students read own school conversations"
  ON public.conversations
  FOR SELECT
  TO authenticated
  USING (
    school_id = public.comm_user_school_id()
    AND public.comm_is_participant(id, school_id)
  );

DROP POLICY IF EXISTS "Students create school conversations" ON public.conversations;
CREATE POLICY "Students create school conversations"
  ON public.conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.comm_is_student_in_school(school_id)
  );

-- Conversation Participants RLS
DROP POLICY IF EXISTS "Participants read conversation members" ON public.conversation_participants;
CREATE POLICY "Participants read conversation members"
  ON public.conversation_participants
  FOR SELECT
  TO authenticated
  USING (
    school_id = public.comm_user_school_id()
    AND public.comm_is_participant(conversation_id, school_id)
  );

DROP POLICY IF EXISTS "Students add same-school participants" ON public.conversation_participants;
CREATE POLICY "Students add same-school participants"
  ON public.conversation_participants
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.comm_is_student_in_school(school_id)
    AND EXISTS (
      SELECT 1
      FROM public.profiles peer
      WHERE peer.id = user_id
        AND peer.school_id = school_id
        AND lower(COALESCE(peer.role, '')) = 'student'
    )
  );

-- Messages RLS (strictly scoped to conversation_participants + same school_id)
DROP POLICY IF EXISTS "Participants read conversation messages" ON public.messages;
CREATE POLICY "Participants read conversation messages"
  ON public.messages
  FOR SELECT
  TO authenticated
  USING (
    school_id = public.comm_user_school_id()
    AND public.comm_is_participant(conversation_id, school_id)
  );

DROP POLICY IF EXISTS "Students send messages in own conversations" ON public.messages;
CREATE POLICY "Students send messages in own conversations"
  ON public.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND public.comm_is_student_in_school(school_id)
    AND public.comm_is_participant(conversation_id, school_id)
  );

-- Notices RLS (school-wide SELECT; school_admin only INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "School members read school notices" ON public.notices;
CREATE POLICY "School members read school notices"
  ON public.notices
  FOR SELECT
  TO authenticated
  USING (
    school_id = public.comm_user_school_id()
    OR public.comm_is_super_admin()
  );

DROP POLICY IF EXISTS "School admins insert notices" ON public.notices;
CREATE POLICY "School admins insert notices"
  ON public.notices
  FOR INSERT
  TO authenticated
  WITH CHECK (
    author_id = auth.uid()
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

-- 7. Enable Supabase Realtime for live chat messages and notices
ALTER TABLE public.messages REPLICA IDENTITY FULL;
ALTER TABLE public.notices REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notices'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
    END IF;
  END IF;
END
$$;
