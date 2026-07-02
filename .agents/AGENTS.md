# Agent Setup

This folder contains repo-local agent guidance for the Angular Signal Form Design System workbench.

## Default Agent Loop

1. Start with `.agents/skills/base-codex/SKILL.md`.
2. Select the narrowest task skill:
   - visual reference reproduction: `design-match`
   - Tailwind, CSS, tokens, responsive layout: `styling`
   - existing wrapper APIs and composition: `ui-components`
   - multi-file setup or structural work: `plan-first`
   - quality audit before handoff: `self-review`
   - durable repo lessons: `self-learning`
3. Prefer existing Material-backed `ui-*` wrappers in `libs/design-system/src/lib/material/components`.
4. Keep exploratory demos in `apps/demo/src/app/component/test`; promote stable examples to `apps/demo/src/app/component/all`.
5. Run `npm run agent:check-skills` after changing `.agents/skills`.
6. Run `npm run check` or `npm run build` after code changes when practical.

## Boundaries

- Do not edit `libs/design-system` or `libs/design-system-types` unless the task explicitly asks for shared library work.
- Do not copy Alex frontend Nx, Jira, domain, or app-service guidance into this repo.
- Pending notes in `.agents/learnings/pending` are evidence only, not canonical guidance.
