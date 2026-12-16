# Git and release workflow

## Branches

- `default` contains production-ready code. Do not develop directly on `default`.
- `develop` is the integration branch for completed work.
- Create work branches from `develop`: `feature/<short-name>`, `fix/<short-name>`, or `docs/<short-name>`.
- Merge reviewed, validated work into `develop`; merge a release-ready `develop` into `default`.
- Keep branches focused and remove them after they are merged.

## Commits

- Use a concise, imperative subject in the format `type(scope): summary`, such as `feat(logs): add quick weight entry`.
- Every commit must explain what changed and why in its body when the subject alone is not clear to someone unfamiliar with the change.
- Include relevant tests or validation in the commit body when useful. Never include secrets.
- Do not commit generated output, dependencies, local configuration, or unrelated changes.

## Release notes

- For every user-facing feature, behavior change, or bug fix, add a release note at `docs/releases/YYYY-MM-DD-<short-description>.md`.
- Explain the user-visible change in plain language. Include affected areas, API or data changes, and validation details when applicable.
- Do not create a release note for a change that has no user-visible impact, such as a typo-only documentation correction.

## Security and upload checklist

Before pushing or otherwise uploading changes:

- Review the complete staged diff and confirm it contains only intended files.
- Verify `.env`, `.env.*`, credentials, tokens, private keys, personal data, and local-only configuration are not staged. Keep `.env.example` limited to safe placeholder values.
- For API changes, check authentication and per-resource ownership authorization, input validation, safe error responses, and relevant tests. Do not expose secrets or sensitive data in API responses or analytics.
- Review dependency and configuration changes for security impact; run the applicable project checks.
- Confirm required release notes are included and all relevant tests, type checks, and builds pass.
- Do not push until the review is complete. If a security concern cannot be resolved, stop and report it.

## Environment files

- Keep real environment files out of Git. `.gitignore` must ignore `.env` and `.env.*` while allowing only a placeholder `.env.example`.
- Never put real credentials in source code, documentation, release notes, or `.env.example`.
