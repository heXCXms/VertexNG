---
name: plan-first
description: Use before new features, structural setup, or ambiguous multi-file changes; make a concrete repo-relative path plan before editing.
---

# Plan First

Use this before starting a new feature, structural setup, or risky multi-file change. In default agent mode, proceed after the plan is clear unless the task crosses a confirmation boundary.

## When to use

Trigger this skill before editing files for new components, pages, routes, agent setup, wrapper APIs, structural refactors, or ambiguous changes touching multiple files.

Skip it for narrow bug fixes, tiny edits, and visual-match tasks handled by `design-match`.

## Plan format

Use `references/template.md` when the task is large. Always include:

- context
- active skills
- files
- open questions
- verification

## Rules

- Use repo-relative paths for files inside this repository.
- Name at least one reference implementation or say the work is greenfield.
- Keep the plan concrete and short.
- Update the plan if scope changes materially.
- In default agent mode, proceed on low-risk setup once the plan is clear; stop only when a confirmation boundary is crossed.
- Do not start multi-file edits before identifying the files, active skills, reference implementation, and verification command.
- If external references are used, name the absolute reference path and adapt only the parts that match this repo.
