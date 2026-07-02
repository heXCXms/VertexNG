---
name: self-review
description: Use before declaring any non-trivial task done. Audit the diff against active skills and anti-patterns, fix new-code issues, and report ready only if clean.
---

# Self Review

Use this before handing off non-trivial work. This is the quality gate for the repo.

## When to use

Trigger this skill:

- before closing non-trivial implementation, documentation, skill, or setup work
- before commit requests on non-trivial changes
- after changing agent guidance or skill routing

Skip only for trivial edits such as typos, tiny renames, or explicit reverts.

## Inputs

Review against:

1. your diff
2. the active task skill rules
3. the anti-pattern catalog loaded through `.agents/skills/anti-patterns/SKILL.md`

## Review Flow

### 1. Check what you introduced

For each edited or created file:

- fix anti-patterns you introduced
- fix task-guide rules you violated
- remove comments that restate the code
- remove unnecessary fallbacks, imports, helpers, or abstractions
- reuse existing wrappers, tokens, helpers, and validation commands where applicable
- align docs, scripts, and skill references

Do not ship known standards violations in the diff.

### 2. Check inherited issues in touched files

For surrounding code you did not edit:

- if the anti-pattern is in the exact lines you touched, fix it now
- if it is outside the touched lines, flag it to the user and keep scope tight

Do not silently expand scope for unrelated cleanup.

### 3. Check the change shape

Ask whether the change:

- is the minimal change for the task
- introduced unnecessary refactors or files
- crossed a confirmation boundary
- skipped the narrowest relevant verification
- caused guidance drift between root `AGENTS.md`, `.agents/AGENTS.md`, skills, and `.codex` references
- touched unrelated user work in a dirty tree

### 4. Learning check

Before declaring a correction-heavy task done, explicitly check whether the task should produce a `self-learning` proposal. This check is mandatory when any of these happened during the task:

- the user corrected the same behavior or convention more than once
- the user explicitly called out a repo convention, skill mismatch, guide mismatch, or missing guidance
- you started an implementation path that was redirected as unsafe, speculative, or not aligned with the repo workflow
- self-review found a recurring anti-pattern or workflow gap not already covered by active guidance

If any condition applies, draft a `self-learning` note inline and ask for approval before finalizing. Do not save the note without explicit approval.

### 5. Prepare the report

## Report

Report briefly:

- files changed
- active guides followed
- anti-pattern status
- verification run
- skipped validation, if any
- whether there are follow-up risks
- whether the task is ready to commit

## Rules

- Do not declare non-trivial work complete with known introduced standards violations.
- Flag inherited issues outside the touched lines instead of silently expanding scope.
- Respect dirty worktrees.
- If a recurring finding or skill mismatch should become shared guidance, propose a `self-learning` note.
- If repo guidance changed, update adjacent docs or skills when feasible.
- Do not report ready to commit if the check is not clean.
