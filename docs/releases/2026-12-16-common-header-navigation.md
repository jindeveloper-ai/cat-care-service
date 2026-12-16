# 2026-12-16 Common Header Navigation

## Summary

Added the common sticky navigation header, unified search modal (`Ctrl/Cmd+K`), and responsive menu panel (`UI-005` / `FR-NAV-001`) using Cheese Tangerine and Care Green WCAG AA design tokens and reusable UI primitives.

## User-visible changes

- **Sticky top header (56px)**: Displays the brand logo, desktop navigation links, search trigger with platform shortcut hint, primary CTA (`오늘 체중 기록하기`), and menu toggle.
- **Unified search modal (`Ctrl/Cmd+K`)**: Supports auto-focus, 200ms debounced filtering, scope filter chips (`전체`, `가이드`, `기록`, `알림`), local recent search history (up to 5 items with individual/clear-all deletion), keyboard navigation (`↑`/`↓`/`Enter`/`ESC`), and Navigating Error guidance in 해요체.
- **Responsive menu panel**: Renders as a slide drawer on mobile (`<=640px`) and a dropdown panel on desktop (`>640px`) with 1-depth/2-depth accordions, active route highlighting, focus trap, scroll lock, and fallback retry banner on load error.

## Affected areas

- `src/components/layout/` (`Header.tsx`, `SearchModal.tsx`, `MenuPanel.tsx`)
- `src/components/ui/` (`Icon.tsx`, `Button.tsx`, `Chip.tsx`, `OverlayDialog.tsx`)
- `src/features/nav/` (`nav.types.ts`, `nav.data.ts`, `nav.hooks.ts`)
- `src/App.tsx`, `src/index.css`, `index.html`

## Validation

- `npm.cmd run typecheck` (`tsc --noEmit`) passed.
- `npm.cmd run build` (`vite build`) passed.
