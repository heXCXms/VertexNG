# Learning Log

## 2026-06-09

- Trigger: Angular 19 to 21 upgrade.
- Rule learned: Angular CLI migrations must run one major version at a time.
- Validation command: `npx ng update @angular/cli@^20 @angular/core@^20 --allow-dirty`, then `npx ng update @angular/cli@^21 @angular/core@^21 --allow-dirty`.

## 2026-06-09

- Trigger: PrimeNG 21 build errors for removed exports.
- Rule learned: PrimeNG 21 uses `primeng/datepicker`, `primeng/select`, and `primeng/tabs`; old `primeng/calendar`, `primeng/dropdown`, and `primeng/tabview` paths are not exported.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: User requested no current changes inside `src/app/common`.
- Rule learned: Treat `src/app/common` as the protected shared component surface unless the task explicitly asks to modify it.
- Validation command: `rg --files -g '!src/app/common/**'`.

## 2026-06-09

- Trigger: Added `@tanstack/angular-query-experimental` to the Angular 21 workbench.
- Rule learned: Pin the experimental package to an exact patch version and provide it with `provideTanStackQuery(new QueryClient(...))` in `app.config.ts`; use promise-returning service methods in `injectQuery` query functions.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: Cleaned `DataService` after introducing TanStack Query.
- Rule learned: Keep `DataService` as the owner of static/generated demo data and typed `queryOptions` factories; consuming components should call those factories with `injectQuery` and bind query loading/error signals directly.
- Validation command: `npm run build`.

## 2026-06-09

- Trigger: Angular 22 migration validation with PrimeNG 21.1.9.
- Rule learned: TypeScript 6 requires `compilerOptions.ignoreDeprecations: "6.0"` when `baseUrl` remains in use; PrimeNG 21.1.9 still peers Angular 21, so Angular 22 builds but leaves `npm ls` in an invalid peer state until a PrimeNG Angular 22-compatible release exists.
- Validation command: `npm run build`; `npm ls @angular/core primeng`.
