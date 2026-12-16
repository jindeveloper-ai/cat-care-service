# 2026-12-16 Care Guide Weight Basics Hero & Photo Compare

## Summary

Added the Care Guide Weight Basics Hero (`WeightGuideHero`) with `src/image.webp` infographic + zoom modal, and the side-by-side cat photo comparison section (`CatBodyCompareSection`) on `/guide` and `/guide/weight`.

## User-visible changes

- **Care Guide Hero (`/guide/weight`)**: Reuses shared `Header`, `Footer`, and `FloatingTabBar`; includes Care Green guide badge, value proposition, CTAs (`/guide/kcal`, `/log`), interactive 4-stage BCS selector with live weekly/monthly safe loss & RER/DER calorie preview, and the `뚱냥이 체형 가이드` infographic (`src/image.webp`) with a zoom modal (`OverlayDialog`).
- Updated the hero title, description, and veterinary note to emphasize daily care and safe weight-loss guidance.
- **Side-by-side Cat Photo Comparison**: Lets users upload a top-down cat photo (with 90° rotate, clear, and one-click profile photo reuse) and compare it next to `1단계`~`5단계` on the reference chart with an animated column highlight frame.

## Affected areas

- `src/components/sections/WeightGuideHero.tsx`, `src/components/sections/CatBodyCompareSection.tsx`
- `src/image.webp`, `src/App.tsx`, `src/index.css`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
- Verified desktop (1280x800) and mobile (375x812) layouts, zoom modal, and 1–5 stage highlights in Chrome with 0 console errors.
