---
name: self-learning
description: Use when the request is to capture, review, promote, reject, archive, or list durable repo-specific lessons, or when recurring corrections and guide mismatches should become shared guidance.
---

# Self Learning

Use this for the repo-local learning loop: proposing, reviewing, and promoting lessons from real Codex usage into shared guidance.

Pending learning notes are evidence only. They are not canonical guidance and must not be loaded during ordinary feature, bug, or review work.

## When to use

Trigger this skill when:

- the request explicitly asks to capture, review, promote, reject, archive, or list a repo-specific learning
- feedback points to a recurring repo-specific correction or convention
- a reviewer correction reveals a missing or stale skill rule
- self-review surfaces a recurring finding, skill mismatch, guide mismatch, or missing anti-pattern
- real repo code differs from a skill or guide and the difference may be broadly useful

Do not trigger this skill when:

- the issue is a one-off implementation detail
- the correction is already clearly documented
- the note would be speculative or has no concrete evidence
- the lesson applies only to one temporary experiment

## Workflow

### Propose

When a candidate learning appears, draft the note inline in chat first. Include:

- `area`
- `priority`
- `source`
- `linked_task`
- summary
- evidence
- recommendation
- proposed destination

Ask for explicit approval before saving. Do not run `npm run agent:learn -- record` unless the user clearly approves the write.

If the user declines, drop the draft. Nothing is written.

### Review

1. Read only relevant notes from `.agents/learnings/pending`.
2. Classify with `references/promotion-policy.md`.
3. Propose `promote`, `revise`, `archive`, or `reject`.
4. Do not edit canonical guidance until the user approves the proposed action.

### Promote

1. Update the canonical destination: the owning skill, `.codex` reference, anti-pattern catalog, or README.
2. Keep the canonical edit concise.
3. Archive the processed note.

## Note Rules

- Store pending notes in `.agents/learnings/pending`.
- Store archived notes in `.agents/learnings/archive`.
- Do not load pending or archived notes as general task context.
- Do not paste secrets, credentials, customer data, or PII into notes.
- Use `linked_task: n/a` only when no useful related slug is available.

## References

- `references/promotion-policy.md`

## Rules

- Never save a pending note without explicit approval.
- Do not use pending or archived notes as ordinary task guidance.
- Promote lessons into one canonical destination.
- Prefer updating an existing skill over creating a new one.
- Keep this skill lean; put classification detail in `references/promotion-policy.md`.
