# 빠른 기록 페이지 Body

## Summary

`/log`에 체중·식사·간식을 입력할 수 있는 기록 폼을 연결했어요. 홈 화면도 같은 입력 컴포넌트를 사용해 동작을 일관되게 유지해요.

## User-visible changes

- `?type=weight`, `?type=meal`, `?type=treat`로 열면 해당 기록 탭이 선택돼요.
- 오늘 또는 과거 날짜의 체중·식사량·간식 기록을 기존 저장 동작으로 제출할 수 있어요.
- 로그인하지 않은 상태에서는 기록이 저장되지 않고 로그인 안내가 표시돼요.

## Validation

- `npm run typecheck` passed.
- `npm run build` passed.
- Browser checked the weight, meal, and treat query states, the unauthenticated save prompt, and the unchanged home quick-log form.
