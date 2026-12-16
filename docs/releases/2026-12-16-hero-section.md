# 2026-12-16 Home Hero Section and Material Icons

## Summary

Added the responsive home Hero section (`UI-001`), switched icons to Google `Material Symbols Rounded`, added reusable `Badge`, `CatAvatar`, and RER/DER calorie utilities, and applied header polish fixes.

## User-visible changes

- **Home Hero section (`UI-001`)**: Single-column mobile (`<=640px`) and 2-column desktop (`>640px`) hero with streak badge, value proposition, primary/secondary CTAs, live cat weight/target/kcal summary card (`tabular-nums`), Care Green progress bar, and 3-second quick-log chips.
- **Google Material Icons & Header polish**: Switched `Icon` to Google `Material Symbols Rounded`, added inline SVG favicon, removed duplicate Chromium search cancel button, and synced desktop dropdown chevron rotation.

## Affected areas

- `src/components/sections/HeroSection.tsx`, `src/lib/calorie.ts`
- `src/components/ui/` (`Badge.tsx`, `CatAvatar.tsx`, `Icon.tsx`)
- `src/components/layout/Header.tsx`, `src/App.tsx`, `src/index.css`, `index.html`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
