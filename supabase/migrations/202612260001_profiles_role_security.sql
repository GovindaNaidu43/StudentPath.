-- STUDENTPATH APPROVAL-GATED MIGRATION: profiles role security
-- Status: REQUIRES REVIEW AND APPROVAL. DO NOT EXECUTE AGAINST LIVE DATABASE.
-- Purpose: prevent authenticated users from changing or inserting admin roles.
-- Verification required before execution:
--   1. Confirm public.profiles has id uuid and role text columns.
--   2. Confirm profiles.id is the auth.users id relationship.
--   3. Export and review existing RLS policies, grants, trigger on_auth_user_created,
--      and trigger function bodies/security modes.
--   4. Confirm which account/process is intended to manage admin roles.
--
-- This migration deliberately fails rather than guessing if profiles.role is absent.
-- It uses service-role access for privileged role administration; no admin-management
-- function or application credential is invented.

DO $$
BEGIN
  IF to_regclass('public.profiles') IS NULL THEN
    RAISE EXCEPTION 'Approval blocked: public.profiles is missing';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'id'
  ) THEN
    RAISE EXCEPTION 'Approval blocked: public.profiles.id is missing';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role'
  ) THEN
    RAISE EXCEPTION 'Approval blocked: public.profiles.role is missing';
  END IF;
END
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING (id = (select auth.uid()));

CREATE POLICY "profiles_insert_own"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  id = (select auth.uid())
  AND (role IS NULL OR role = 'student')
);

CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = (select auth.uid()))
WITH CHECK (id = (select auth.uid()));

-- Prevent browser-authenticated roles from writing role values at column privilege level.
REVOKE UPDATE (role) ON public.profiles FROM authenticated;
REVOKE INSERT (role) ON public.profiles FROM authenticated;
REVOKE ALL ON public.profiles FROM anon;

-- GRANT TABLE PRIVILEGES DOES NOT RE-GRANT COLUMN PRIVILEGES REMOVED ABOVE.
GRANT SELECT, UPDATE, INSERT ON public.profiles TO authenticated;

-- Existing application observations use admin/student role values. This migration
-- does not change existing role values or create a role-management function.
-- The Supabase service_role bypasses RLS and remains the only non-application
-- privilege in this migration capable of changing role values.
