# AGENTS.md

This file is the Codex entrypoint for this repository.

Read order:

1. [`.codex/skills/angular-signal-form-design-system/SKILL.md`](.codex/skills/angular-signal-form-design-system/SKILL.md)
2. [`.codex/skills/angular-signal-form-design-system/references/repo-guide.md`](.codex/skills/angular-signal-form-design-system/references/repo-guide.md)
3. [`.agents/AGENTS.md`](.agents/AGENTS.md)
4. The relevant skill in [`.agents/skills/`](.agents/skills/)

## Skill Activation Gate

Before planning, editing, review, or deep investigation:

- Match the request against the Skill Index below.
- If a skill matches, load the relevant `SKILL.md` first.
- When both a workflow skill and a task skill apply, load both.
- Route using this index and skill frontmatter; do not scan full skill bodies just to choose a skill.
- State which guide or skill is being used, then follow the local workflow in [`.agents/AGENTS.md`](.agents/AGENTS.md).

## Verification Standard

- Run `npm run agent:check-skills` after changing `.agents/skills`.
- Run `npm run check` or `npm run build` after code changes when practical.
- Run `npm test` only when specs exist or the change is logic-heavy.
- Report skipped validation with a concrete reason.

## Skill Index

| Skill | Triggers |
| --- | --- |
| `anti-patterns` | better-way questions, repo-wide standards, quality audits, recurring avoid/prefer rules |
| `base-codex` | default operating mode for non-trivial work in this repo |
| `design-match` | screenshot, Figma URL, wireframe, visual mock, fidelity polish |
| `plan-first` | new feature, structural setup, multi-file implementation, ambiguous edits |
| `self-learning` | capture, review, promote, reject, archive, or list durable repo lessons |
| `self-review` | non-trivial task completion, pre-handoff quality audit |
| `styling` | Tailwind, CSS, responsive layout, tokens, Angular Material theme overrides |
| `ui-components` | existing `ui-*` wrapper APIs, wrapper selection, workbench composition |

Keep this file as a router. Put workflow details in skills and project policy in `.codex/skills/angular-signal-form-design-system/references/`.
