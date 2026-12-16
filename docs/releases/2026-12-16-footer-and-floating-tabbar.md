# 2026-12-16 Common Footer and Mobile Floating Tab Bar

## Summary

Added the common site footer (`Footer`) with non-diagnostic care disclosure and the mobile TDS floating 4-tab bar (`FloatingTabBar`) per `UI-001`, `DEC-03`, `Frontend Guide v2.2`, and `toss.md`.

## User-visible changes

- **Site Footer**: Brand identity, 3 navigation link columns (`서비스`, `케어 가이드`, `계정`), non-diagnostic RER/DER & weight report care disclaimer in 해요체, and `Asia/Seoul` copyright notice.
- **Mobile Floating Tab Bar (`<=640px`)**: 420px max-width 24px-radius floating pill with 4 destinations (`홈`, `기록`, `알림`, `리포트`), filled active Material icon vs outline inactive icons, and safe-area bottom spacing on the footer so text is never obscured.

## Affected areas

- `src/components/layout/Footer.tsx`, `src/components/layout/FloatingTabBar.tsx`
- `src/components/ui/Icon.tsx`, `src/App.tsx`, `src/index.css`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
- Verified desktop (1280x800) and mobile (375x812) layouts and tab navigation in Chrome with 0 console errors.
