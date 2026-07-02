---
name: angular-signal-form-design-system
description: Project-specific, use-case based guidance for turning this Angular Signal Form Design System workspace into a production-ready design system. Use when Codex needs to add, modify, debug, review, document, or validate Material-backed signal form wrapper components, app workbench pages, Tailwind/global styling, routes, data services, build/test commands, or repository conventions. Includes a learning log pattern for recording newly discovered repo-specific rules.
---

# Angular Signal Form Design System

## Overview

Use this skill to work consistently in this repo's Angular Signal Form Design System workbench. Prefer local component patterns and documented use cases over generic Angular examples.

## Workflow

1. Identify the use case first: component wrapper, workbench demo, integration bug, styling token, data scenario, migration, or documentation.
2. Read `references/use-cases.md` for the matching workflow.
3. Read `references/repo-guide.md` before touching architecture, routes, app config, or wrapper APIs.
4. For non-trivial work, read `.agents/skills/base-codex/SKILL.md` and then the narrowest `.agents` task skill.
5. Read `references/learning-log.md` for previous discoveries and update it when a new durable project rule is learned.
6. Keep edits outside `libs/design-system` and `libs/design-system-types` unless the user explicitly asks to change shared library behavior.
7. Run `npm run build` after implementation when practical. Use `npm test` only when tests exist or the request touches testable behavior.

## Project Notes

- The app uses Angular CLI with scripts in `package.json`: `npm start`, `npm run build`, `npm run check`, `npm test`.
- Angular Material is the component foundation. Global demo tokens live in `apps/demo/src/styles.css`; reusable library tokens live in `libs/design-system/src/lib/styles`.
- Shared wrappers live in `libs/design-system/src/lib/material/components` and `libs/design-system/src/lib/custom/components`.
- Shared data interfaces, helpers, and mappers live in `libs/design-system-types/src/lib`.
- Demo pages live in `apps/demo/src/app/component/all` and `apps/demo/src/app/component/test`.
- Workbench shell, route, global token, docs, and skill changes are outside the shared component surface.
- `.agents` contains repo-local agent workflows for design matching, styling, wrapper selection, self-review, and self-learning.

## Component Conventions

- Define narrow exported TypeScript types for option unions such as severity, size, placement, and variants.
- Prefer default input values that make the component usable with minimal markup.
- Emit typed events through `output<T>()`; use `model<T>()` for two-way values or selections.
- For form wrappers, use Angular signal forms `Field<T>` inputs. Bind with lowercase `[formField]` where the Material/native control directly represents the field value; keep composite controls manual unless they implement a signal forms control contract.
- Use simple icon class inputs for compatibility where nearby wrappers already expose them, and prefer Angular Material controls for new behavior.
- Avoid broad refactors while adding a component; keep API shape consistent with nearby wrappers.

## Self-Learning

When a build failure, migration issue, naming rule, Angular Material API change, or repo convention is discovered and likely to recur, add a short entry to `references/learning-log.md` with:

- Date
- Trigger
- Rule learned
- Validation command

Keep entries concise and factual. Do not log one-off mistakes, temporary debugging notes, or user-private information.

For agent workflow lessons, use `.agents/skills/self-learning/SKILL.md`. Pending learning notes live under `.agents/learnings/pending` and are evidence only until promoted into canonical guidance.

## Validation

After changes, prefer `npm run build`. Run `npm run agent:check-skills` after editing `.agents/skills`. If the work starts or changes runtime behavior, run or start the relevant Angular command and report any skipped validation.
