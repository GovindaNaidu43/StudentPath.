# Migration Boundary

Two approval-gated security migrations are present:

- `202612260001_profiles_role_security.sql`
- `202612260002_career_media_storage_security.sql`

They are implementation drafts for review, not executable live changes. The live project has no captured migration history or complete SQL schema dump, so profile and Storage state must be exported and verified before execution.

**Do not run these migrations against the live project until explicitly approved.**

## Migration safety boundary

- The profile migration verifies required `profiles.id` and `profiles.role` columns before applying RLS and privilege changes.
- The migration does not assume or create a role-management function.
- The Storage migration preserves public read access and removes existing career-media mutation policies before recreating admin-only policies.
- Existing policies and account dependencies must be exported and reviewed before either migration is applied.
