# StudentPath Final Security Review

## Review scope

Reviewed the complete working-tree diff and all newly created security files. No SQL was executed, no production configuration was changed, and no commit, push, or deployment was performed.

## Confirmed safe changes

- Next.js 16.3.2 is using the correct `proxy.ts` convention with an exported `proxy(request)` function and the SSR cookie adapter pattern.
- `/admin` and all nested dashboard/editor pages are protected by the root admin layout and the dashboard layout. Protected server pages also call `requireAdmin()` independently.
- Every admin Server Action in `src/app/admin/actions.ts` calls `requireAdmin()` before database work.
- Admin API routes independently call `requireAdmin()`:
  - `src/app/api/admin/ai-test/route.ts`
  - `src/app/api/admin/media/route.ts`
- The deprecated `POST /api/admin/login` does not authenticate or set legacy cookies and returns HTTP 410.
- The profile page is server-gated with `requireAuthenticatedUser()`.
- The password reset request validates email, uses a callback with `next=/auth/update-password`, exchanges the code server-side, and sends the browser to the update-password page. The callback accepts only the intended `/admin` and `/auth/update-password` destinations.
- Logout now expires every `sb-*` auth cookie regardless of whether the remote Supabase `signOut` call succeeds.
- Media API authorization, size/type allowlists, and filename validation are enforced server-side. WebP validation was narrowed to require RIFF plus a `WEBP` signature.
- The mentor API requires an authenticated Supabase user and validates message count, role, content length, and prompt length.
- TypeScript and the production build pass.
- `git diff --check` passes.

## Problems discovered

1. **Fixed: mentor test payload mismatch**
   - `src/app/(platform)/test-ai/page.tsx` sent `{ message: input }`, while `src/app/api/mentor/route.ts` requires `{ messages: [...] }`.
   - It now sends a valid one-message array.

2. **Fixed: logout was not guaranteed to clear browser cookies**
   - `src/app/api/auth/logout/route.ts` now clears all `sb-*` cookies in the response even if the Supabase server sign-out reports an error.

3. **Fixed: WebP media validation was too broad**
   - `src/app/api/admin/media/route.ts` previously accepted any RIFF container for a WebP declaration.
   - It now requires both RIFF and the `WEBP` signature bytes.

4. **Mentor API has no distributed rate limit**
   - `src/app/api/mentor/route.ts` has only request-content limits.
   - There is no durable per-user/IP quota, Redis/Upstash protection, CDN/WAF limit, or provider spend enforcement.
   - The present implementation must not be described as rate-limited.

5. **Duplicate logout UI implementations remain**
   - Logout behavior is shared conceptually but repeated in:
     - `src/components/navigation/Navbar.tsx`
     - `src/features/profile/components/ProfilePageClient.tsx`
     - `src/features/profile/components/ProfilePanel.tsx`
   - This is maintainability duplication, not an authorization bypass.

6. **Supabase migrations remain approval-gated**
   - Both migrations are deliberately not executable against the live database until the live schema and policies are verified.

7. **Focused ESLint is not fully clean**
   - It reports 4 existing `no-explicit-any`/unused import errors in admin careers and profile code, plus 10 warnings.
   - These do not block the production build, and no broad cleanup was performed.

## Required fixes

- Add distributed mentor rate limiting before production claims or public exposure.
- Add provider spend alerts and hard quotas for the Gemini key.
- Export the live `profiles` table metadata, RLS policies, column grants, auth trigger, and trigger function before applying migration 001.
- Export every `storage.objects` policy for `career-media` before applying migration 002.
- Confirm whether public reads from the `career-media` bucket are required.
- Confirm that no application flow requires direct authenticated-user writes to Storage.
- Decide and document the approved administrator role-management process; the migration intentionally provides no application role-management function.

## SQL risks

### `202612260001_profiles_role_security.sql`

- The live `profiles.id` type, `profiles.role` type, constraints, and auth-user relationship are unverified.
- Existing policies with names not matching the three known names may remain unless they conflict with or grant additional role privileges.
- The migration drops only exact policy names `profiles_select_own`, `profiles_insert_own`, and `profiles_update_own`.
- Revoking `UPDATE(role)` and `INSERT(role)` from `authenticated` is the correct browser-self-escalation guard, but it can break application code or trigger/role provisioning assumptions that require direct role writes.
- Existing `anon` privileges are broadly revoked from the table.
- No existing role values or admin accounts are changed, reducing accidental lockout risk.
- The migration cannot detect a missing intended admin account or unknown existing role-management trigger. Review is required before execution.

### `202612260002_career_media_storage_security.sql`

- The migration sets the `career-media` bucket to public and 50 MB with an explicit media MIME allowlist.
- Public `SELECT` is recreated for `career-media`.
- Upload/update/delete are restricted to authenticated users whose `profiles.role = 'admin'`.
- The dynamic cleanup pass searches policy expressions for `career-media`; a permissive mutation policy not containing that literal could survive.
- The migration adds explicit cleanup for only three known mutation policy names.
- Existing Storage policies must be exported and fully audited.
- Public bucket read is a possible product requirement; confirm it rather than assuming it.
- Direct authenticated Storage writes may break if the application or an existing feature depends on them.

## Tests and results

| Check | Result |
|---|---|
| Full working-tree diff reviewed | Pass |
| All `/admin` layouts/pages | Pass |
| Independent admin Server Action checks | Pass |
| Independent admin API checks | Pass |
| Next 16 `proxy.ts` + Supabase SSR pattern | Pass |
| Server logout cookie clearing | Pass after fix |
| Profile server gate | Pass |
| Password reset callback/update flow | Pass structurally |
| Mentor authentication and validation | Pass |
| Mentor distributed rate-limit protection | Missing |
| Media authorization and validation | Pass after WebP fix |
| Storage migration review | Approval-gated / unresolved live-policy risks |
| `npx tsc --noEmit --incremental false` | Pass |
| `npm run build` | Pass |
| Focused ESLint | 4 errors, 10 warnings |
| `git diff --check` | Pass |
| SQL execution | Not performed |
| Production configuration change | Not performed |
| Git commit/push/deploy | Not performed |

## Remaining manual actions

- Apply migration 001 only after live schema and policy verification.
- Apply migration 002 only after live Storage policy verification.
- Confirm a working admin account remains after migration 001.
- Configure distributed rate limiting and provider quotas.
- Verify Supabase redirect allow-list entries for `/auth/callback`.
- Execute password-reset, logout, role-rejection, media upload/delete, and mentor abuse tests in a staging environment.
