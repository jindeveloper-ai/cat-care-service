---
name: cat-care-project
description: Apply these shared development, validation, and dependency-integrity rules to all work in the Cat Care Service project.
---

# Cat Care Service project rules

## Product references

- Before implementing or changing product behavior or UI, consult the [MVP Requirements Google Sheet](https://docs.google.com/spreadsheets/d/15H_lFbB5ZYJU4VvHbCyaTGPRn4SqZKx4rUdyQlOiJNs/edit?gid=1900000001#gid=1900000001) for MVP scope, functional requirements, data/API contracts, and acceptance criteria.
- Consult the [MVP Frontend Guide Google Doc](https://docs.google.com/document/d/1Ie4rpC-8ITO5AuBiAss88wtYSm9g46UVOagT5xzGPg0/edit?tab=t.0) for frontend architecture, screen flows, interaction patterns, accessibility, and implementation guidance.
- Consult `toss.md` for Toss Design System reference tokens, components, typography, and interaction patterns; apply them consistently with the Cat Care Service brand and frontend guide.
- Treat the requirements document as the source for product behavior and scope, and the frontend guide as the source for frontend design and implementation. If they conflict or leave an important decision open, ask before making a consequential product or UX choice.
- Follow `docs/GIT_RULES.md` for branch, commit, release-note, environment-file, and pre-upload security requirements.
- Use the workspace Serena MCP for cross-file symbol navigation and refactoring when available; prefer built-in search for simple lookups.
- Apply `.github/copilot-instructions.md` for the project-local Ponytail/Caveman minimal-change guidance in Copilot.

## Stack and implementation

- This is a React, TypeScript, and Vite application.
- Use strict TypeScript; avoid `any` and model data and component props explicitly.
- Consult the MVP Frontend Guide Google Doc before building UI. Break screens into focused components, and reuse existing components or extract shared components when the same UI or behavior is used in multiple places.
- Prefer concise, straightforward code. Avoid unnecessary abstractions, duplication, and indirection while keeping types and behavior clear.
- Build UI with accessible semantic HTML and responsive CSS.
- Keep components focused. Put shared styles in `src/index.css` unless a component needs isolated styling.
- Keep changes focused on the requested behavior.

## Dependencies and integrity

- Add open-source dependencies only when needed and keep `package.json` and `package-lock.json` in sync.
- Before installing package contents, ensure the lockfile contains an integrity hash for every registry package; do not install if any are missing.
- Install from the verified lockfile with `npm ci --ignore-scripts`, which checks package integrity against the lockfile.
- Run `npm audit signatures` after installation to verify registry signatures and attestations. If verification fails or is unavailable, stop and report it before relying on the packages.

## Validation

- Run `npm run typecheck` and `npm run build` after code changes.
