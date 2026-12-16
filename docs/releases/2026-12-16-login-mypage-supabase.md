# 2026-12-16 Login, Email Verification, My Page, and Supabase Integration

## Summary

Added Login/Sign-Up with email verification (`UI-006`), My Page (`UI-007` / `FR-MYP-001`) with cat health logs and cat profile photo upload, right-side Header profile avatar navigation, and live Supabase (PostgreSQL + Auth + Storage) integration.

## User-visible changes

- **Login, Sign-Up & Email Verification (`UI-006`)**: Segmented `로그인` / `회원가입` tabs backed by Supabase Auth (`signUp`, `verifyOtp`, `resend`, `signInWithPassword`, `signOut`) with real confirmation emails, 3-dot button loader, duplicate-signup detection, auto-redirect after email confirmation callback, and Navigating Error copy in 해요체.
- **Header auth & profile navigation**: Shows text-only `로그인` when signed out and a circular cat profile avatar button on the right when signed in (navigating to `/mypage`).
- **My Page (`UI-007` / `FR-MYP-001`)**:
  - Cat health status log CRUD (`weight`, `meal`, `treat`, `stool`, `water`, `medication`, `activity/mood`, `symptom/vet memo`) with category filter chips and automatic `current_weight_kg` recalculation.
  - Cat profile photo upload, replacement, and deletion stored in Supabase Storage (`cat-photos` bucket) and synced live to Header, Hero, and My Page.
  - Account nickname/password update (with current password re-verification) and immediate Hard Delete withdrawal (`delete_my_account()` RPC + sign-out).

## Database & API changes

- Applied Supabase migration `init_cat_care_mvp_schema` creating `public.users`, `public.cats`, `public.diet_weight_logs`, and `public.reminders` with 16 table RLS policies, 4 Storage RLS policies (`cat-photos`), FK/query indexes, auto-sync triggers (`on_auth_user_created`, `diet_weight_logs_sync_weight`), and `public.delete_my_account()` RPC.
- Added `@supabase/supabase-js` and `.env.example` (real credentials stay excluded in `.env`).

## Validation

- `npm.cmd audit signatures` verified 38 registry signatures and 24 attestations (0 vulnerabilities, 0 missing integrity hashes).
- `npm.cmd run typecheck` and `npm.cmd run build` passed.
- Verified desktop (1280x800) and mobile (375x812) layouts and flows in Chrome with 0 console errors.
