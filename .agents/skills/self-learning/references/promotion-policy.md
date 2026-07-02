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

Promote to an existing skill when the lesson changes how Codex should perform a specific task and the skill already owns that workflow.

## Promote to `.codex/skills/angular-signal-form-design-system`

Promote there when the lesson affects all Codex work in this repo, especially project boundaries, validation commands, or architecture.

## Promote to anti-patterns

Promote to `.agents/skills/anti-patterns/references/catalog.md` when the lesson describes something Codex should avoid across the repo and it is recurring or explicitly called out as a convention.

## Promote to README

Promote to `README.md` only when the lesson is useful for humans running the project, not only agents.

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
