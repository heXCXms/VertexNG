# Self-Learning Promotion Policy

Use this file to classify pending learning notes and decide where accepted lessons belong.

## Inputs

Each note should include:

- `area`
- `priority`
- `source`
- `linked_task`
- summary
- evidence
- recommendation
- proposed destination

Reject or revise notes that lack concrete evidence.

## Promote to an existing `.agents` skill

Promote to an existing skill when:

- the lesson changes how Codex should perform a specific task
- the skill already owns that workflow
- the update can be stated as a concise rule, checkpoint, or routing boundary

Examples:

- wrapper selection belongs in `ui-components`
- visual fidelity workflow belongs in `design-match`
- token and responsive layout rules belong in `styling`
- handoff checks belong in `self-review`

## Promote to `.codex/skills/angular-signal-form-design-system`

Promote there when the lesson affects all Codex work in this repo, especially project boundaries, validation commands, or architecture.

## Promote to anti-patterns

Promote to `.agents/skills/anti-patterns/references/catalog.md` when:

- the lesson describes something Codex should avoid across the repo
- the correction is not limited to one feature type
- the issue appears in two or more places, was an agent correction, or a user explicitly flagged it as a repo convention

Discovered anti-pattern additions go through the self-learning loop. Explicitly requested catalog edits can still update the catalog directly.

## Promote to README

Promote to `README.md` only when the lesson is useful for humans running the project, not only agents.

## Promote to root `AGENTS.md`

Promote to root `AGENTS.md` only when routing changes: a skill is added, renamed, removed, or its trigger changes materially.

Keep root `AGENTS.md` concise. Workflow detail belongs in skills or `.codex` references.

## Promote to a new skill

Promote to a new skill when:

- the lesson repeats often enough to justify a focused workflow
- existing skills do not own the task
- the new skill has a clear trigger and narrow responsibility

New-skill promotion is manual. Create `.agents/skills/<new-skill>/SKILL.md`, add direct `references/` files only when needed, update root `AGENTS.md`, then run `npm run agent:check-skills`.

## Archive without promotion

Archive when the note is too specific, weakly evidenced, already covered, duplicate, or rejected by the user.

## Priority

- `critical`: actively incorrect pattern, security issue, or broken convention that blocks correctness
- `standard`: repeated correction, missing skill rule, or real code diverges from guidance
- `nice-to-have`: optional clarification or minor wording improvement

## Rules

- Promote to one canonical destination.
- Keep accepted guidance concise.
- Do not copy full pending notes into canonical docs.
- Do not promote speculative lessons.
- Do not use pending notes as ordinary task guidance.
