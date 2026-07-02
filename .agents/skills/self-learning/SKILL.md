---
name: self-learning
description: Use to capture, review, promote, or archive durable repo-specific lessons from real Codex work.
---

# Self Learning

Use this for the repo-local learning loop. Pending notes are evidence only, not canonical guidance.

## When to use

Trigger this skill when a request asks to capture or promote a learning, feedback reveals a recurring repo convention, self-review finds missing guidance, or real code differs from current guidance in a way likely to recur.

## Workflow

### Propose

Draft the note inline first:

- `area`
- `priority`
- `source`
- `linked_task`
- summary
- evidence
- recommendation
- proposed destination

Ask for explicit approval before saving a pending note.

### Review

1. Read only relevant notes from `.agents/learnings/pending`.
2. Classify with `references/promotion-policy.md`.
3. Propose promote, revise, archive, or reject.
4. Edit canonical guidance only after approval.

### Promote

1. Update the owning skill, `.codex` reference, README, or anti-pattern catalog.
2. Keep the canonical edit concise.
3. Archive the processed note.

## References

- `references/promotion-policy.md`

## Rules

- Never save a pending note without explicit approval.
- Do not use pending or archived notes as ordinary task guidance.
- Promote lessons into one canonical destination.
- Prefer updating an existing skill over creating a new one.

