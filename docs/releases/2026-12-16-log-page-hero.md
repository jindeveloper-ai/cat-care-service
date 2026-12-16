# 빠른 기록 페이지 Hero

## Summary

`/log`의 공통 안내 카드를 UI-002 전용 Hero 영역으로 분리하고, 가이드 하위 메뉴에 빠른 기록 진입점을 추가했어요.

## User-visible changes

- UI-002 배지, 제목, 안내 문구를 독립된 Hero 섹션으로 표시해요.
- 메뉴의 케어 가이드 하위 항목에서 `빠른 기록`을 선택하면 `/log?type=weight`로 이동해요.

## Validation

- `npm run typecheck` passed.
- `npm run build` passed.
- Confirmed `/log?type=weight` renders the UI-002 Hero and the guide submenu item navigates to it.
