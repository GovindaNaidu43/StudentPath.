# StudentPath Phase 1 Security Audit

**Audit scope:** Authentication, admin authorization, Supabase access, storage, API routes, and public/protected application entry points.  
**Branch:** `security/auth-hardening`  
**Git status:** Clean before audit  
**Audit date:** 2026-12-26  
**Status:** Phase 1 complete. Repository-side fixes were implemented after the audit; live Supabase database and Storage changes remain unexecuted and approval-gated.

## Executive Summary

The repository has a centralized `requireAdmin()` helper that authenticates with `supabase.auth.getUser()` and checks `profiles.role`. All discovered Server Actions and admin API routes call it or are deprecated. However, `/admin` route protection is incomplete: only the dashboard route group layout performs the centralized role check; the career editor is outside that layout and has no server-side authorization. Middleware performs no authentication or session refresh, and the mentor API is public and has no authentication or rate limiting. Supabase RLS, role-management policies, table grants, triggers, and Storage policies are not verified by the local evidence set, so profile escalation and Storage authorization require live configuration review before being declared safe.

## Findings

### SEC-001

- **Severity:** Critical
- **Affected file:** `src/app/admin/(editor)/careers/[id]/page.tsx`
- **Exact problem:** The career editor route is under `src/app/admin/(editor)`, outside `src/app/admin/(dashboard)/layout.tsx`, and the route component uses the browser-style Supabase client without calling `requireAdmin()` or otherwise verifying the server session.
- **Why it is a problem:** Route groups do not enforce authorization. The page may read career content and related data for an unauthenticated or non-admin request. The route is not protected by the dashboard layout.
- **Potential impact:** Unauthorized disclosure of admin-only career-management data and a misleading unauthenticated state; mutations are separately protected, but reads and the editor UI remain exposed.
- **Recommended solution:** Apply centralized `requireAdmin()` to this page and consider centralizing protection in `src/app/admin/layout.tsx` for every `/admin` route. Keep independent checks in Server Actions and APIs.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No.

### SEC-002

- **Severity:** High
- **Affected files:** `middleware.ts`; `src/lib/supabase/server.ts`
- **Exact problem:** Middleware only returns `NextResponse.next()` and does not refresh or validate Supabase sessions. The server client cookie adapter catches cookie-setting failures instead of guaranteeing session refresh.
- **Why it is a problem:** Middleware is not an auth boundary and the application relies on route-level/server-client checks. Session refresh is not centrally guaranteed for every request.
- **Potential impact:** Stale sessions, inconsistent authentication behavior after refresh, and expired sessions that are only detected inconsistently.
- **Recommended solution:** Implement Supabase SSR middleware or equivalent supported session refresh for relevant routes, while retaining server-side route/action/API authorization. Handle cookie refresh in Server Actions and route handlers explicitly.
- **Can be fixed safely in code:** Yes, using the installed Supabase SSR and Next.js conventions.
- **Requires Supabase Dashboard configuration:** No for code; redirect allow-list review may be relevant.

### SEC-003

- **Severity:** High
- **Affected file:** `src/app/api/mentor/route.ts`
- **Exact problem:** The public mentor endpoint calls Gemini with no authentication, authorization, rate limiting, per-user or per-IP cost controls, and no API-key availability check before constructing the client.
- **Why it is a problem:** Anyone can invoke a server-side paid API and consume quota or cost budget. Prompt limits reduce payload size but do not prevent repeated abuse.
- **Potential impact:** Gemini quota exhaustion, unexpected billing, denial-of-service, and abusive automated usage.
- **Recommended solution:** Decide whether mentor access is public or authenticated. Require authentication if the product requires account ownership, add request limits, rate limiting, content limits, and safe key handling. Add a monitoring/usage limit if available.
- **Can be fixed safely in code:** Partially. Application-code authentication/rate limiting can be fixed, but production distributed rate limits and quota controls may require Vercel/Supabase infrastructure configuration.
- **Requires Supabase Dashboard configuration:** No for basic auth; possibly yes for provider-side quota alerts and usage controls.

### SEC-004

- **Severity:** High
- **Affected file:** `src/lib/auth/authorization.ts`
- **Exact problem:** Admin status is read from `profiles.role`, but the live RLS policies, grants, column-level privileges, profile triggers, and profile-modification functions are unverified.
- **Why it is a problem:** Application-side `requireAdmin()` can be bypassed if the database itself permits a student to modify `profiles.role`, or if an unexpected role value/trusted trigger is introduced.
- **Potential impact:** A normal authenticated student could elevate their own role or another user's role and gain access to every app-level admin check.
- **Recommended solution:** Lock down `profiles` with RLS, restrict direct role updates and admin profile inserts, preserve student access only to their own profile, and verify grants and trigger behavior. Add role checks in database policies only if a trusted server role/claim design supports it.
- **Can be fixed safely in code:** Application checks can be hardened, but the database permissions and RLS require approved migration SQL.
- **Requires Supabase Dashboard configuration:** Yes for live RLS, policies, grants, and trigger/function verification.

### SEC-005

- **Severity:** High
- **Affected file:** `src/app/(account)/profile/page.tsx`
- **Exact problem:** The student profile page has no server-component/session check and only uses browser `getUser()` to render state. There is no explicit redirect or server-side denial for an unauthenticated visitor.
- **Why it is a problem:** A protected user view is determined by client state instead of a server route guard. Browser auth state can lag, disappear, or be stale during navigation.
- **Potential impact:** Unauthorized rendering of profile UI; inconsistent or spoofed UI state, although profile data is not currently loaded directly in this page.
- **Recommended solution:** Add a server-side authenticated-user check and redirect unauthenticated users to `/auth`. Avoid browser-only auth decisions for protected pages.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No.

### SEC-006

- **Severity:** High
- **Affected files:** `src/app/admin/(dashboard)/page.tsx`; `src/app/admin/(editor)/careers/[id]/page.tsx`; `src/app/admin/(dashboard)/exams/[id]/page.tsx`
- **Exact problem:** These server components use `src/lib/supabase/client.ts`, a browser/public Supabase client, instead of the SSR server client. The dashboard layout gates the dashboard route group, but editor pages do not have an independent gate.
- **Why it is a problem:** Server-side page rendering is not deriving all data from the authenticated server session. Access depends on RLS and layout placement instead of explicit server authorization.
- **Potential impact:** Admin data may be read without server authorization if RLS is insufficient, and editor data may be exposed through unauthenticated access.
- **Recommended solution:** Replace admin server-page reads with `createSupabaseServerClient()` and call `requireAdmin()` in every admin page, especially pages outside the dashboard layout.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** RLS verification may still be required for defense in depth.

### SEC-007

- **Severity:** High
- **Affected file:** `src/app/api/admin/media/route.ts`
- **Exact problem:** Media operations call `requireAdmin()` and validate file size/type in application code, but live Storage bucket and policy configuration is unverified. Existing public-read bucket behavior is known, but upload/delete/update policies and ownership restrictions are not.
- **Why it is a problem:** The route-level check is not sufficient if Storage policies are permissive or if direct Supabase Storage calls can reach the bucket from the browser. File MIME type and name checks are weak without server-side policy enforcement and file-magic validation.
- **Potential impact:** Unauthorized upload/delete/overwrite or unrestricted public object manipulation, subject to live policy behavior.
- **Recommended solution:** Confirm public read requirements and add restricted authenticated/admin upload/delete policies. Enforce allow-listed MIME types and magic bytes, bounded filenames/paths, and no path traversal. Prefer an admin-only route and avoid direct browser mutation.
- **Can be fixed safely in code:** Application validation can be improved safely. Storage policy changes require approval and a migration file.
- **Requires Supabase Dashboard configuration:** Yes for upload/delete/update policies and bucket settings.

### SEC-008

- **Severity:** Medium
- **Affected file:** `src/app/(account)/auth/page.tsx`
- **Exact problem:** Login/signup rely on browser Supabase calls, with no explicit email normalization or password policy validation before submission. Supabase handles provider errors, but user-facing provider messages are displayed directly and signup is based on a runtime `window.location.origin` redirect.
- **Why it is a problem:** There is no consistent client-side validation contract, and full provider messages may expose implementation details or create a poor/unsafe error experience. Redirect URLs should be constrained and known.
- **Potential impact:** Poor error handling, usability issues, and redirect misconfiguration if the runtime origin is unexpected or not in the Supabase allow-list.
- **Recommended solution:** Add strict email/password validation, generic user-facing error mapping, and use a known callback route. Verify Supabase redirect allow-list and email confirmation settings through Dashboard before changing redirect behavior.
- **Can be fixed safely in code:** Validation and error handling can be fixed. Dashboard redirect configuration requires approval.
- **Requires Supabase Dashboard configuration:** Potentially yes for redirect allow-list and email templates.

### SEC-009

- **Severity:** Medium
- **Affected file:** `src/app/(account)/auth/page.tsx`
- **Exact problem:** The repository has no password-reset or reset-completion flow in the discovered auth implementation. Session persistence and logout exist partially but are browser-oriented.
- **Why it is a problem:** Required account recovery and expired-session handling are incomplete or unverified.
- **Potential impact:** Users cannot safely recover password access through the application, and expired session behavior is inconsistent.
- **Recommended solution:** Implement validated password reset request and reset callback pages using Supabase SSR, with verified redirects and server-side session handling.
- **Can be fixed safely in code:** Yes after confirming the required callback URL and Supabase redirect settings.
- **Requires Supabase Dashboard configuration:** Potentially yes for redirect allow-list and email templates.

### SEC-010

- **Severity:** Medium
- **Affected files:** `src/components/navigation/Navbar.tsx`; `src/components/navigation/DashboardNavbar.tsx`; `src/app/(account)/profile/page.tsx`; `src/features/profile/components/ProfilePanel.tsx`
- **Exact problem:** Logout is initiated in browser components with `supabaseAuth.auth.signOut()`. There is no server logout route or server-side verification of session invalidation behavior across all protected entry points.
- **Why it is a problem:** Browser-only sign-out may behave inconsistently when navigation, SSR cookies, and refresh flows are involved.
- **Potential impact:** A stale or reused session may reach protected routes until refresh or browser state cleanup succeeds.
- **Recommended solution:** Add a server-side logout route/action that clears the Supabase session and redirect cookies, then update all logout UI to call it.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No.

### SEC-011

- **Severity:** Medium
- **Affected files:** `src/app/(account)/auth/callback/route.ts`; `src/lib/auth/authorization.ts`
- **Exact problem:** The callback only allows `next=/admin` or defaults to `/explore`; this prevents basic open redirect, but it derives destination from profile role after exchanging the code. It also calls `getCurrentProfile()` which creates another server client and relies on the RLS-readable profile record.
- **Why it is a problem:** Callback destination and role routing are coupled to profile availability/RLS. A profile read failure or missing profile can silently route to Explore instead of rejecting/handling the account state.
- **Potential impact:** OAuth/email-confirmation login can route incorrectly, and access decisions may become unavailable due to profile/RLS configuration.
- **Recommended solution:** Centralize callback validation and profile lookup, distinguish missing profile from profile read failure, and only route administrators after a verified server session and trusted role lookup.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** Profile trigger/RLS verification may be required.

### SEC-012

- **Severity:** Medium
- **Affected file:** `src/app/admin/(dashboard)/settings/page.tsx`
- **Exact problem:** The settings UI displays hardcoded-looking public project and partially masked key examples. The live project URL and masked Gemini key are not complete secrets, but values are presented as UI configuration rather than environment-derived server values.
- **Why it is a problem:** It creates risk of stale configuration, accidental disclosure, and confusion about whether a key is real or configured. It does not appear to expose the full service-role or Gemini key.
- **Potential impact:** Secret recognition and configuration leakage; if masking is later removed or values become live, browser exposure would be more severe.
- **Recommended solution:** Remove full or partial key values from browser-rendered UI and show only non-sensitive configuration status derived server-side.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No.

### SEC-013

- **Severity:** Medium
- **Affected files:** `src/app/admin/actions.ts`; `src/features/careers/service.ts`
- **Exact problem:** Administrative mutations call `requireAdmin()`, and the Server Actions validate several text/JSON/ID fields. JSON values are parsed by local helpers, but object shape and nested field constraints are not fully type/schema validated before database writes.
- **Why it is a problem:** Authorization is strong, but malformed or unexpectedly shaped nested content could cause partial writes or data corruption. Database RLS is also unverified.
- **Potential impact:** Invalid content, partial mutation failures, or resource abuse through a valid authenticated admin account.
- **Recommended solution:** Use strict typed schemas for nested career/exam content, validate URL schemes/slug formats, and ensure workflow operations use bounded transactions or compensating checks where possible.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No, although RLS and write grants should be reviewed for defense in depth.

### SEC-014

- **Severity:** Low
- **Affected files:** `src/app/api/admin/ai-test/route.ts`; `src/app/api/admin/login/route.ts`
- **Exact problem:** The Gemini test route is independently protected by `requireAdmin()` and validates a 12,000-character prompt. The login route is safely deprecated with HTTP 410.
- **Why it is a problem:** The AI route has no rate limiting or usage accounting and the deprecated login route is safe but may remain discoverable. No confidentiality secret appears to be exposed by the route itself.
- **Potential impact:** An authenticated admin could repeatedly invoke Gemini and consume quota, or errors could reveal operational state through logs.
- **Recommended solution:** Add admin rate limiting/usage accounting and provider error abstraction. Remove or document the deprecated endpoint for API clients.
- **Can be fixed safely in code:** Yes for rate limiting and response handling.
- **Requires Supabase Dashboard configuration:** Production distributed rate limiting may require external configuration.

### SEC-015

- **Severity:** Low
- **Affected file:** `src/app/admin/actions.ts`
- **Exact problem:** Database operation errors are logged on the server and generic messages are returned to the caller. This is generally appropriate, although server logs include Supabase error objects rather than request context.
- **Why it is a problem:** Useful diagnostics are present, but log correlation and safe log redaction are not standardized.
- **Potential impact:** Operational debugging difficulty or accidental sensitive details in logs if future changes add row data to log payloads.
- **Recommended solution:** Use structured logs with operation name and redacted request metadata. Keep database internals out of UI/API responses.
- **Can be fixed safely in code:** Yes.
- **Requires Supabase Dashboard configuration:** No.

## Areas Verified Safe or Contained

- `src/app/admin/actions.ts` calls `requireAdmin()` before each career, exam, and settings mutation discovered in the file.
- `src/app/api/admin/media/route.ts`, `src/app/api/admin/ai-test/route.ts` call `requireAdmin()` independently.
- `src/app/api/admin/login/route.ts` is deprecated and returns 410; it does not perform a legacy environment-password login.
- `src/lib/auth/authorization.ts` uses `supabase.auth.getUser()`, not `getSession()` alone, for identity verification.
- No Supabase service-role key or server credential was found in the scanned application source files.
- The signup and OAuth callback restrict callback `next` routing to `/admin` or `/explore`.
- Media route checks file size, image/video MIME category, and sanitized filenames before upload.
- The admin media route validates delete names and the AI test route validates prompt length/body shape.

## Supabase and Database Evidence Gaps

The repository's `supabase/schema.inventory.json` identifies the live Supabase project and certain tables/buckets, but marks these items unverified:

- `profiles` RLS policies, grants, foreign key, trigger, and role constraints
- Profile trigger function body and security mode
- Public table RLS policies and grants
- Storage policy definitions
- Storage bucket update/delete behavior beyond the public configuration
- Complete table DDL, primary keys, constraints, and migration history
- Supabase redirect allow-list

These gaps mean the audit cannot conclusively prove that database and Storage policy changes are safe or vulnerable. Live dashboard or SQL-console evidence is required for final verification.

## Recommended Fix Order

1. Protect `/admin/(editor)/careers/[id]` and all `/admin` routes with centralized server authorization.
2. Implement server logout and protected profile route handling.
3. Add Supabase SSR session refresh and expired-session handling.
4. Verify and harden live `profiles` RLS/grants/triggers before relying on profile role as the only admin source.
5. Prepare and approve Storage policy SQL for the `career-media` bucket.
6. Add mentor authentication/rate limiting and Gemini usage controls.
7. Complete password reset and callback validation flows.
8. Replace public Supabase client usage in server components with server SSR clients.

## Phase 1 Completion Criteria

- Git branch and working tree verified.
- Authentication and admin entry points inspected.
- Server Actions and admin APIs inspected.
- Supabase server/browser clients inspected.
- Profile role and live policy evidence status assessed.
- Storage bucket configuration and policy evidence status assessed.
- Gemini endpoints and abuse risks assessed.
- Report written without code or database changes.
