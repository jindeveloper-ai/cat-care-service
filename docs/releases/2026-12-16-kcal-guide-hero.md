# 2026-12-16 Recommended Calorie Guide Hero (/guide/kcal)

## Summary

Added the Recommended Daily Calorie Guide Hero (`KcalGuideHero`) on `/guide/kcal`, reusing shared layout and UI components (`Header`, `Footer`, `FloatingTabBar`, `Badge`, `Button`, `Chip`, `Field`, `Icon`) with a real-time RER/DER and gram-portion calculator.

## User-visible changes

- **Interactive RER/DER Calculator (`/guide/kcal`)**: Calculates resting energy requirement (`RER = 70 * weight^0.75`), daily recommended calories (`DER` for weight loss `×0.8`, neutered maintenance `×1.2`, intact maintenance `×1.4`), 10% treat calorie cap, and daily/per-meal gram portions based on food energy density (`kcal/100g`).
- Updated the hero heading, description, and veterinary note to make the feeding-amount message easier to scan.

## Affected areas

- `src/components/sections/KcalGuideHero.tsx`, `src/lib/calorie.ts`
- `src/App.tsx`, `src/index.css`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
