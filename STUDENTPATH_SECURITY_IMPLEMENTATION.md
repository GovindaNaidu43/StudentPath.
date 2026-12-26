# StudentPath Security Implementation

**Branch:** `security/auth-hardening`  
**Status:** Repository code implementation complete; live database and external configuration changes remain approval-gated.

## Completed Application Changes

### Admin protection
- Added centralized `requireAdmin()` enforcement to the common `/admin/layout.tsx`, so route groups under `/admin` cannot rely on child layout boundaries.
- The dashboard layout retains independent authorization.
- Added direct `requireAdmin()` calls to career and exam editor server pages.
- Replaced browser Supabase client usage in admin dashboard/editor server components with `createSupabaseServerClient()`.
- Existing Server Actions and admin API routes retain independent `requireAdmin()` checks.

### Session and logout
- Replaced `middleware.ts` with Next.js 16 `proxy.ts` session refresh using `@supabase/ssr` cookie updates.
- Proxy refreshes `getUser()` sessions and redirects unauthenticated protected `/admin` and `/profile` requests.
- Added `POST /api/auth/logout`, using Supabase global sign-out and cookie adapters.
- Updated profile, navbar, and profile-panel logout buttons to call the server logout route.

### Student profile
- Moved the existing profile UI to `src/features/profile/components/ProfilePageClient.tsx`.
- Added a server component wrapper that requires authentication and redirects unauthenticated users.

### Authentication
- Added email normalization and password minimum-length validation.
- Added auth callback query error mapping for authentication, profile, and admin failures.
- Added callback handling for the password recovery destination.
- Added `/auth/reset-password` and `/auth/update-password` pages.
- Password reset uses a verified callback route and never returns whether an account exists.
- Callback and profile reads now distinguish missing profile, profile read error, and verified profile.

### Mentor API
- `/api/mentor` now requires a verified Supabase user.
- Missing Gemini configuration returns HTTP 503 with a generic message.
- Gemini key remains server-only.
- Existing 1-to-20 message and 4000-character-per-message validation remains.
- No in-memory rate limiter was added or described as production distributed protection. Distributed abuse control requires external configuration.

### Admin media
- Media upload restricts MIME types to JPEG, PNG, WebP, GIF, MP4, and WebM.
- Media upload verifies file signatures against the declared type.
- Upload size remains capped at 50 MB.
- Filenames are normalized, sanitized, bounded, and stripped of leading dots.
- Delete names reject slashes, traversal, and unsafe characters.
- Existing public read behavior is preserved in the prepared policy migration.

### Admin validation and configuration
- Added strict nested career array schemas and bounded fields.
- Added registration-link and official-website URL validation.
- Replaced hardcoded-looking Gemini/Supabase key values in settings with server environment status labels.
- Added generic AI/media and database error handling while retaining server diagnostics.

## Modified Files

- `proxy.ts`
- `src/app/admin/layout.tsx`
- `src/app/admin/(editor)/careers/[id]/page.tsx`
- `src/app/admin/(dashboard)/page.tsx`
- `src/app/admin/(dashboard)/exams/[id]/page.tsx`
- `src/app/admin/actions.ts`
- `src/app/(account)/profile/page.tsx`
- `src/features/profile/components/ProfilePageClient.tsx`
- `src/components/navigation/Navbar.tsx`
- `src/features/profile/components/ProfilePanel.tsx`
- `src/app/api/auth/logout/route.ts`
- `src/app/(account)/auth/page.tsx`
- `src/app/(account)/auth/callback/route.ts`
- `src/app/(account)/auth/reset-password/page.tsx`
- `src/app/(account)/auth/update-password/page.tsx`
- `src/app/api/mentor/route.ts`
- `src/app/api/admin/ai-test/route.ts`
- `src/app/api/admin/media/route.ts`
- `src/app/admin/(dashboard)/settings/page.tsx`
- `src/lib/auth/authorization.ts`
- `src/lib/server-validation.ts`

## Created Files

- `STUDENTPATH_SECURITY_AUDIT.md`
- `STUDENTPATH_SECURITY_IMPLEMENTATION.md`
- `STUDENTPATH_SECURITY_TEST_REPORT.md`
- `STUDENTPATH_SUPABASE_REQUIRED_ACTIONS.md`
- `supabase/migrations/202612260001_profiles_role_security.sql`
- `supabase/migrations/202612260002_career_media_storage_security.sql`

## Removed

- `middleware.ts` was renamed to `proxy.ts` for the Next.js 16 convention.
