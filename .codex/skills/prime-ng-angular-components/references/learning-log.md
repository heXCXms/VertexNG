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
