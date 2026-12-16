# 2026-12-16 Upcoming Reminders Completion & Add Modal

## Summary

Updated the upcoming reminders flow so completing any reminder immediately hides it from today's list, only `DAILY` reminders automatically schedule for the next day, and users can create new reminders directly via a reusable modal.

## User-visible changes

- **Completion behavior**: Clicking `완료` immediately removes the reminder from today's `다가오는 알림` list. `DAILY` reminders reschedule `scheduled_at` to tomorrow at the same KST time and automatically reappear the next day; non-`DAILY` reminders disable (`is_enabled = false`) upon completion.
- **Add Reminder modal**: Added `+ 알림 추가` button and `ReminderModal` (reusing `OverlayDialog`, `Field`, `Chip`, and `Button`) to create reminders (`MEAL`, `WEIGH_IN`, `CARE`) with date/time, repeat rule (`DAILY`, `NONE`, `WEEKLY`, `MONTHLY`), and memo saved directly to Supabase `public.reminders`.

## Affected areas

- `src/features/reminders/ReminderModal.tsx`
- `src/components/sections/HomeBodySection.tsx`
- `src/features/mypage/useMypageStore.ts`, `src/features/mypage/mypage.types.ts`
- `src/App.tsx`

## Validation

- `npm.cmd run typecheck` and `npm.cmd run build` passed.
