# Cat Care Service Copilot instructions

Follow `docs/SKILL.md` for project conventions and consult its linked product references before changing UI or behavior.

## Small, complete changes

- Inspect the relevant code and existing components first; reuse established helpers and UI before adding new ones.
- Make the smallest complete change that meets the request. Avoid speculative features, dependencies, abstractions, and duplicate code.
- Keep code concise and readable, but never remove required behavior, validation, error handling, security, accessibility, or tests to reduce line count.
- Use Serena's semantic tools for cross-file symbol navigation and refactoring when available; use simpler built-in search for straightforward lookups.

## Clear communication

- Reply concisely in the user's language while preserving technical details, important caveats, and safe step order.
- Keep code, commands, paths, and error messages exact. Do not use broken or ambiguous wording to shorten an explanation.

These project-local rules adapt [Ponytail](https://github.com/DietrichGebert/ponytail) and [Caveman](https://github.com/JuliusBrussee/caveman) for Cat Care Service.
