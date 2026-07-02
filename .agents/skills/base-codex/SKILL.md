---
name: base-codex
description: Use as the default repo-local operating mode before any non-trivial task in this Angular Signal Form Design System workbench.
---

# Base Codex

Use this as the baseline agent mode for the repo. It keeps future work tied to the local design-system workbench instead of generic Angular examples.

## When to use

Trigger this skill at the start of any non-trivial work in this project, especially when editing code, adding demos, reviewing style, or updating agent guidance.

## Workflow

1. Read `.codex/skills/angular-signal-form-design-system/SKILL.md` for the current project contract.
2. Check `.agents/AGENTS.md` for the local agent loop.
3. Pick the narrowest `.agents/skills/*` workflow that matches the task.
4. Inspect nearby code before editing.
5. Keep changes scoped to the task and respect dirty worktrees.
6. Validate with the narrowest useful command.
7. Run `self-review` before declaring non-trivial work complete.

## Rules

- Prefer repo patterns over generic Angular, Angular Material, or Tailwind advice.
- Use Angular signal APIs and standalone imports that match nearby wrappers.
- Prefer existing `ui-*` wrappers and workbench patterns before introducing new primitives.
- Treat `libs/design-system` and `libs/design-system-types` as protected shared library surfaces unless the task explicitly targets them.
- Keep final reports concrete: files changed, checks run, and any skipped validation.
