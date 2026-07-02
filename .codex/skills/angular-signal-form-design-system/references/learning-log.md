# Learning Log

## 2026-06-09

- Trigger: Angular 19 to 21 upgrade.
- Rule learned: Angular CLI migrations must run one major version at a time.
- Validation command: `npx ng update @angular/cli@^20 @angular/core@^20 --allow-dirty`, then `npx ng update @angular/cli@^21 @angular/core@^21 --allow-dirty`.

## 2026-06-09

- Trigger: Archived historical migration note for the former Prime UI stack.
- Rule learned: The current codebase no longer depends on the former Prime UI packages; use Angular Material/CDK for new wrappers.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: User requested no current changes inside the shared design-system surface.
- Rule learned: Treat `libs/design-system` and `libs/design-system-types` as protected shared library surfaces unless the task explicitly asks to modify them.
- Validation command: `rg --files -g '!libs/design-system/**' -g '!libs/design-system-types/**'`.

## 2026-06-09

- Trigger: Added `@tanstack/angular-query-experimental` to the Angular workbench.
- Rule learned: Pin the experimental package to an exact patch version and provide it with `provideTanStackQuery(new QueryClient(...))` in `app.config.ts`; use promise-returning service methods in `injectQuery` query functions.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: Cleaned `DataService` after introducing TanStack Query.
- Rule learned: Keep `DataService` as the owner of static/generated demo data and typed `queryOptions` factories; consuming components should call those factories with `injectQuery` and bind query loading/error signals directly.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: Angular 22 migration validation.
- Rule learned: TypeScript 6 requires `compilerOptions.ignoreDeprecations: "6.0"` when `baseUrl` remains in use; keep dependency peer checks focused on the current Angular Material stack.
- Validation command: `npm run build`; `npm ls @angular/core @angular/material`.

## 2026-07-01

- Trigger: Added local `.agents` guidance adapted from `alex-frontend/.agents`.
- Rule learned: Keep portable agent workflows in `.agents`, bridge them from the Codex skill, and exclude Alex frontend Nx/Jira/domain-specific skills unless this repo gains the same architecture.
- Validation command: `npm run agent:check-skills`.

## 2026-07-02

- Trigger: Cleaned duplicate design-system component surfaces.
- Rule learned: Keep reusable UI components under `libs/design-system/src/lib/material/components`; do not recreate the old root `components`, `base`, `config`, or `i18n` trees.
- Validation command: `npm run check -- --skip-nx-cache`.

## 2026-07-02

- Trigger: Categorized the Material-backed wrapper component folders.
- Rule learned: Organize `libs/design-system/src/lib/material/components` by component purpose: `actions`, `forms`, `feedback`, `layout`, `overlays`, and `data-display`; import through the matching category path.
- Validation command: `npm run check -- --skip-nx-cache`.

## 2026-07-02

- Trigger: Refactored Material form wrappers for Angular 22 signal forms.
- Rule learned: Use `Field<T>` inputs and lowercase `[formField]` from `@angular/forms/signals` only where the bound control directly represents the field value. Do not also bind value/state inputs such as `[value]`, `[disabled]`, `[required]`, `[readonly]`, `[min]`, `[max]`, or `[attr.maxlength]` on the same node; the signal field state/schema owns those. Keep composite controls manual unless they implement a signal forms control contract.
- Validation command: `npx nx build demo --skip-nx-cache`.
