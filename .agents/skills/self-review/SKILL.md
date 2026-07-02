---
name: self-review
description: Use before declaring any non-trivial task done; audit the diff against active skills and anti-patterns.
---

# Self Review

Use this before handing off non-trivial work.

## When to use

Trigger this skill before closing non-trivial implementation, documentation, skill, or setup work. Skip only for trivial edits such as typos or explicit reverts.

## Review flow

1. Check every edited or created file.
2. Fix anti-patterns you introduced.
3. Confirm the change stayed inside the task boundary.
4. Confirm docs, scripts, and skill references agree.
5. Run proportional verification.
6. Decide whether the task revealed a durable learning that belongs in `self-learning`.

## Report

Report briefly:

- files changed
- active guides followed
- anti-pattern status
- verification run
- skipped validation, if any
- whether there are follow-up risks

## Rules

- Do not declare non-trivial work complete with known introduced standards violations.
- Flag inherited issues outside the touched lines instead of silently expanding scope.
- Respect dirty worktrees.
- If a recurring finding or skill mismatch should become shared guidance, propose a `self-learning` note.

