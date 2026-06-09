---
name: prime-ng-angular-components
description: Project-specific, use-case based guidance for turning this Angular 21 + PrimeNG 21 workspace into a production-ready design system. Use when Codex needs to add, modify, debug, review, document, or validate PrimeNG wrapper components, app workbench pages, Tailwind/global styling, routes, data services, build/test commands, or repository conventions. Includes a learning log pattern for recording newly discovered repo-specific rules.
---

# PrimeNG Angular Components

## Overview

Use this skill to work consistently in this repo's Angular 21 + PrimeNG 21 design-system workbench. Prefer local component patterns and documented use cases over generic Angular examples.

## Workflow

1. Identify the use case first: component wrapper, workbench demo, integration bug, styling token, data scenario, migration, or documentation.
2. Read `references/use-cases.md` for the matching workflow.
3. Read `references/repo-guide.md` before touching architecture, routes, app config, or wrapper APIs.
4. Read `references/learning-log.md` for previous discoveries and update it when a new durable project rule is learned.
5. Keep edits outside `src/app/common` unless the user explicitly asks to change shared components.
6. Run `npm run build` after implementation when practical. Use `npm test` only when tests exist or the request touches testable behavior.

## Project Notes

- The app uses Angular CLI with scripts in `package.json`: `npm start`, `npm run build`, `npm run check`, `npm test`.
- PrimeNG is configured in `src/app/app.config.ts` with the Aura preset and `.dark` dark mode selector.
- Shared wrappers live in `src/app/common/common/components`.
- Shared data interfaces and mappers live in `src/app/common/common/resources`.
- Demo pages live in `src/app/component/all` and `src/app/component/test`.
- Workbench shell, route, global token, docs, and skill changes are outside the shared component surface.

## Component Conventions

- Define narrow exported TypeScript types for option unions such as severity, size, placement, and variants.
- Prefer default input values that make the component usable with minimal markup.
- Emit typed events through `output<T>()`; use `model<T>()` for two-way values or selections.
- Support both simple internal state and external `FormControl` when building form controls, following `ui-input`.
- Use PrimeIcons class names for icon inputs and PrimeNG tooltip support where relevant.
- Avoid broad refactors while adding a component; keep API shape consistent with nearby wrappers.

## Self-Learning

When a build failure, migration issue, naming rule, PrimeNG 21 API change, or repo convention is discovered and likely to recur, add a short entry to `references/learning-log.md` with:

- Date
- Trigger
- Rule learned
- Validation command

Keep entries concise and factual. Do not log one-off mistakes, temporary debugging notes, or user-private information.

## Validation

After changes, prefer `npm run build`. If the work starts or changes runtime behavior, run or start the relevant Angular command and report any skipped validation.
