---
name: prime-ng-angular-components
description: Project-specific guidance for working in the prime-ng-and-other-component Angular app. Use when Codex needs to add, modify, debug, or review Angular 19 standalone components, PrimeNG 19 wrapper components, Tailwind/global styling, demo pages, routes, data services, or build/test commands in this repository.
---

# PrimeNG Angular Components

## Overview

Use this skill to work consistently in this repo's Angular 19 + PrimeNG 19 component wrapper library. Prefer local component patterns over generic Angular examples.

## Workflow

1. Inspect the relevant component under `src/app/common/common/components` before editing.
2. Use Angular standalone components, signal-style APIs (`input`, `output`, `model`, `computed`, `signal`, `effect`) and inline templates/styles unless the existing component already uses separate files.
3. Wrap PrimeNG controls instead of reimplementing their behavior. Import the exact PrimeNG modules/directives needed by the wrapper.
4. Keep wrapper selectors in the `ui-*` namespace and component class names in `Ui*Component` form.
5. Update demo or usage code under `src/app/component/all` when the request affects visible examples.
6. Run `npm run build` after implementation when practical. Use `npm test` only when tests exist or the request touches testable behavior.

## Project Notes

- The app uses Angular CLI with scripts in `package.json`: `npm start`, `npm run build`, `npm test`.
- PrimeNG is configured in `src/app/app.config.ts` with the Aura preset and `.dark` dark mode selector.
- Shared wrappers live in `src/app/common/common/components`.
- Shared data interfaces and mappers live in `src/app/common/common/resources`.
- Demo pages live in `src/app/component/all` and `src/app/component/test`.
- Read `references/repo-guide.md` when adding a new wrapper, changing component APIs, or updating demos.

## Component Conventions

- Define narrow exported TypeScript types for option unions such as severity, size, placement, and variants.
- Prefer default input values that make the component usable with minimal markup.
- Emit typed events through `output<T>()`; use `model<T>()` for two-way values or selections.
- Support both simple internal state and external `FormControl` when building form controls, following `ui-input`.
- Use PrimeIcons class names for icon inputs and PrimeNG tooltip support where relevant.
- Avoid broad refactors while adding a component; keep API shape consistent with nearby wrappers.

## Validation

After changes, prefer `npm run build`. If the work starts or changes runtime behavior, run or start the relevant Angular command and report any skipped validation.
