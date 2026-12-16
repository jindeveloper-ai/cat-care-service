# 2026-12-16 Home Body Section (Quick Log, Recurring Reminders, Weight & Diet Report)

## Summary

Added the home body section (`HomeBodySection`) below the Hero on `/` implementing 3-second quick logging (`FR-LOG-001`), upcoming recurring reminders (`FR-SCH-001`), and daily/monthly average weight & diet reports (`FR-RPT-001`) backed by live Supabase tables.

## User-visible changes

- **3-second Quick Log (`FR-LOG-001`)**: Inline `체중` / `식사` / `간식` quick entry with date selector (defaults to KST today, allows past dates, blocks future dates), live weight delta preview, 3-dot loader, and immediate remaining-goal feedback saved to Supabase `public.diet_weight_logs`.
- **Upcoming Recurring Reminders (`FR-SCH-001`)**: TDS `ListHeader` + `ListRow` routine list with repeat badges (`매일` / `매주` / `매월`), one-click completion advancing `scheduled_at` to the next cycle in Supabase `public.reminders`, and default routine seeding when empty.
- **Weight & Diet Report (`FR-RPT-001`)**: Segmented toggle between `최근 7일` (1-day daily average) and `월간` (1-month monthly average across recent 6 months) with inline SVG trend chart, Care Green target weight dashed line, period change / normal meal rate / treat count metrics, 해요체 insights, and non-diagnostic rapid weight loss warning.

## Affected areas

- `src/components/sections/HomeBodySection.tsx`
- `src/lib/report.ts`
- `src/features/mypage/useMypageStore.ts`, `src/features/mypage/mypage.types.ts`
- `src/components/ui/Icon.tsx`, `src/App.tsx`, `src/index.css`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
- Verified desktop (1280x800) and mobile (375x812) layouts in Chrome with 0 console errors and 0 horizontal overflow.
