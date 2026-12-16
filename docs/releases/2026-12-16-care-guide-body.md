# 2026-12-16 Care Guide Weight Basics Body (Profile/Goal Form & Safe Loss Principles)

## Summary

Added the Care Guide body section (`WeightGuideBodySection`) below the photo comparison card on `/guide` and `/guide/weight`, connecting live Supabase `public.cats` profile updates (`FR-CAT-001`) alongside the Safe Weight Loss 3 Principles guide (`FR-RPT-001`, `FR-LOG-001`, `DEC-03`).

## User-visible changes

- **Cat Profile & Target Weight Setup (`FR-CAT-001`)**: Edit cat name, target weight (`0.5~25.0kg`), 4-stage body condition (`마름`/`적정`/`통통`/`뚱냥이`), birth year-month (blocks future dates), and neutered status with live remaining-weight and RER/DER recommended kcal preview, saved directly to Supabase `public.cats`.
- **Safe Weight Loss 3 Principles (`FR-RPT-001`, `FR-LOG-001`, `DEC-03`)**: Weekly fasting weigh-in routine, weekly 2% / monthly 5% safe weight-loss threshold, portion & 10%-treat guideline, and non-diagnostic veterinary consultation notice.

## Affected areas

- `src/components/sections/WeightGuideBodySection.tsx`
- `src/features/mypage/useMypageStore.ts`, `src/features/mypage/mypage.types.ts`
- `src/components/sections/HeroSection.tsx`, `src/App.tsx`, `src/index.css`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
- Verified desktop (1280x800) and mobile (375x812) layouts and live kcal/remaining previews in Chrome with 0 console errors.
