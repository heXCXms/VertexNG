# Agent Setup

This folder contains repo-local task workflows for the Angular Signal Form Design System workbench. The root `AGENTS.md` is the entrypoint and skill router; this file owns the local operating loop.

## Activation Gate

Before non-trivial planning, editing, review, or investigation:

1. Match the request to the root `AGENTS.md` Skill Index.
2. Load `.agents/skills/base-codex/SKILL.md`.
3. Load the narrowest matching task skill.
4. Inspect nearby repo code or references before editing.
5. Keep implementation and guidance changes scoped to the matched task.

## Default Agent Loop

1. Start with `.codex/skills/angular-signal-form-design-system/SKILL.md`, then `.agents/skills/base-codex/SKILL.md`.
2. Select the narrowest task skill:
   - visual reference reproduction: `design-match`
   - Tailwind, CSS, tokens, responsive layout: `styling`
   - existing wrapper APIs and composition: `ui-components`
   - multi-file setup or structural work: `plan-first`
   - quality audit before handoff: `self-review`
   - durable repo lessons: `self-learning`
   - standards and avoid/prefer checks: `anti-patterns`
3. Prefer existing Material-backed `ui-*` wrappers in `libs/design-system/src/lib/material/components`.
4. Keep exploratory demos in `apps/demo/src/app/component/test`; promote stable examples to `apps/demo/src/app/component/all`.
5. Run `npm run agent:check-skills` after changing `.agents/skills`.
6. Run `npm run check` or `npm run build` after code changes when practical.
7. Run `self-review` before declaring non-trivial work complete.

## Boundaries

- Do not edit `libs/design-system` or `libs/design-system-types` unless the task explicitly asks for shared library work.
- Do not copy Alex frontend Nx, Jira, domain, or app-service guidance into this repo.
- Pending notes in `.agents/learnings/pending` are evidence only, not canonical guidance.

## Learning Loop

- Propose a `self-learning` note when a correction, recurring finding, or guide mismatch should become shared guidance.
- Save pending learning notes only after explicit user approval.
- Promote accepted lessons into exactly one canonical owner: a task skill, `.codex` project guidance, the anti-pattern catalog, or human-facing docs.
- Archive processed notes after promotion or rejection.
