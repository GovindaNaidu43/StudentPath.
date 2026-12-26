-- STUDENTPATH APPROVAL-GATED MIGRATION: career-media Storage security
-- Status: REQUIRES REVIEW AND APPROVAL. DO NOT EXECUTE AGAINST LIVE DATABASE.
-- Purpose: preserve public reads while restricting upload/update/delete to admins.
-- Verification required before execution:
--   1. Export all existing storage.objects policies for bucket_id='career-media'.
--   2. Confirm public read behavior is still required.
--   3. Confirm public.profiles.id and public.profiles.role match the inventory.
--   4. Verify no application flow depends on direct authenticated-user Storage writes.
--
-- This migration removes all existing INSERT, UPDATE, and DELETE policies for
-- career-media so an overlooked permissive policy cannot remain active.
-- Public SELECT access is recreated. This is a configuration change, not data deletion.

UPDATE storage.buckets
SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']::text[]
WHERE id = 'career-media';

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname NOT IN ('career_media_public_read')
      AND (COALESCE(qual::text, '') LIKE '%career-media%' OR COALESCE(with_check::text, '') LIKE '%career-media%')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', policy_record.policyname);
  END LOOP;
END
$$;

-- Remove mutation policies by dynamically addressing each policy that targets the bucket.
-- Policy SQL cannot filter by bucket in pg_policies.where, so retain a second explicit
-- cleanup pass for known permissive mutation policy names before approval review.
DROP POLICY IF EXISTS "career_media_upload_admin" ON storage.objects;
DROP POLICY IF EXISTS "career_media_update_admin" ON storage.objects;
DROP POLICY IF EXISTS "career_media_delete_admin" ON storage.objects;
DROP POLICY IF EXISTS "career_media_public_read" ON storage.objects;

CREATE POLICY "career_media_public_read"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'career-media');

CREATE POLICY "career_media_upload_admin"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'career-media'
  AND EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (select auth.uid())
      AND role = 'admin'
  )
);

CREATE POLICY "career_media_update_admin"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'career-media'
  AND EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (select auth.uid())
      AND role = 'admin'
  )
)
WITH CHECK (
  bucket_id = 'career-media'
  AND EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (select auth.uid())
      AND role = 'admin'
  )
);

CREATE POLICY "career_media_delete_admin"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'career-media'
  AND EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (select auth.uid())
      AND role = 'admin'
  )
);
