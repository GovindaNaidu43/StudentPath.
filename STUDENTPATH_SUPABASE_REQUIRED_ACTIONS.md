# StudentPath Supabase and External Actions Required

**No live database, Storage, Vercel, or Supabase configuration was changed.**

## 1. Review and Export Profile Security Evidence

Before approving `202612260001_profiles_role_security.sql`, verify:

- `public.profiles.id` and `public.profiles.role` types, nullability, and defaults.
- The foreign key relationship from `profiles.id` to `auth.users.id`.
- Existing RLS policies for `profiles`.
- Existing grants for `anon`, `authenticated`, and `service_role`.
- The `on_auth_user_created` trigger and function body/security mode.
- Every existing application or operational process that manages `role`.
- Whether role values outside `admin` and `student` exist.

The migration prevents authenticated role updates and insertions of `admin`, while preserving service-role administration only. It does not create or guess an admin-management function.

## 2. Apply Profile Migration Only After Approval

Migration: `supabase/migrations/202612260001_profiles_role_security.sql`

This migration:

- Enables RLS on `profiles`.
- Creates own-profile select/insert/update policies.
- Allows insert only for `NULL` or `student` role values.
- Revokes role column insert/update privileges from `authenticated`.
- Revokes table access from `anon`.
- Preserves service-role bypass for approved administrative role changes.

Verification after approval:

```sql
select policyname, cmd, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'profiles';

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'profiles';

select column_name, privilege_type
from information_schema.role_column_grants
where table_schema = 'public' and table_name = 'profiles';
```

Test with an authenticated student: an update to `role='admin'` must fail, and updating permitted profile fields must succeed. Test with service_role only if a trusted operator process is intentionally being verified.

## 3. Review and Export Storage Policies

Before approving `202612260002_career_media_storage_security.sql`, verify:

- The `career-media` bucket is intentionally public for reads.
- Every existing `storage.objects` policy affecting `career-media`.
- Whether direct browser uploads/downloads are used outside `/api/admin/media`.
- Existing file size and MIME restrictions.
- Existing folder/ownership conventions.

## 4. Apply Storage Migration Only After Approval

Migration: `supabase/migrations/202612260002_career_media_storage_security.sql`

This migration:

- Preserves public bucket read access.
- Removes existing mutation policies that target `career-media`.
- Adds admin-only insert/update/delete policies based on `profiles.role='admin'`.
- Sets a 50 MB file limit and allows only the application-supported MIME types.

Verification after approval:

```sql
select policyname, cmd, qual, with_check
from pg_policies
where schemaname = 'storage' and tablename = 'objects';

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'career-media';
```

Test public read, student upload/delete, and admin upload/delete/update separately.

## 5. Supabase Auth Dashboard Actions

Verify or configure:

- `/auth/callback` is allowed for email-confirmation and OAuth redirects.
- `/auth/reset-password` and `/auth/update-password` are included as recovery destinations if required by provider policy.
- Email confirmation is enabled and templates use the application callback route.
- Password recovery templates use `/auth/callback?next=/auth/update-password`.
- Google OAuth redirect URI includes the deployed callback URL and local development URL as needed.
- The exact redirect allow-list is reviewed without using wildcard origins unless deliberately approved.

Do not add production URLs or wildcard redirects without review.

## 6. Gemini and Vercel Actions

- Confirm `GEMINI_API_KEY` exists only in server/deployment environment variables.
- Add provider quota alerts and spending limits.
- Configure a production distributed rate limiter or edge abuse control if Vercel/your infrastructure supports it.
- Do not rely on in-memory rate limiting as production protection.
- Review Gemini logs and usage after enabling authenticated mentor access.

## Exact Next Action Required

1. Approve or revise the two SQL migrations.
2. Apply profile migration in a non-production or staging Supabase environment first.
3. Apply Storage migration only after policy inventory.
4. Verify Supabase Auth redirect allow-list and email templates.
5. Configure distributed mentor rate limiting and Gemini quota controls.
6. Perform the manual scenarios in `STUDENTPATH_SECURITY_TEST_REPORT.md`.
