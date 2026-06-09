# Use Cases

## Workbench Shell

Use for navigation, page titles, global shell styles, and route behavior.

- Edit `src/app/app.component.*`, `src/app/app.routes.ts`, or `src/styles.css`.
- Keep the shell utilitarian and dense enough for repeated component review.
- Avoid marketing copy and decorative layout.
- Validate with `npm run build`.

## Component Demo

Use when a component already exists and needs examples.

- Prefer `src/app/component/test` for experimental states.
- Use `src/app/component/all` only for examples that represent stable design-system behavior.
- Include realistic states: loading, disabled, invalid, empty, long text, dense lists, and responsive layouts.
- Do not change wrapper implementation inside `src/app/common` unless explicitly requested.

## Shared Component Wrapper

Use only when the user explicitly asks to change `src/app/common`.

- Inspect nearby wrappers first.
- Preserve `ui-*` selectors and `Ui*Component` class names.
- Use PrimeNG 21 exports such as `primeng/datepicker`, `primeng/select`, and `primeng/tabs`.
- Prefer signal APIs and standalone component imports.
- Update workbench examples after API changes.

## Styling Tokens

Use for shared visual foundations outside component internals.

- Keep design-system CSS variables in `src/styles.css`.
- Maintain both light and `.dark` values when adding tokens.
- Do not override PrimeNG internals globally unless the behavior must apply everywhere.

## Migration

Use for Angular, PrimeNG, Tailwind, or TypeScript upgrades.

- Run Angular migrations one major version at a time.
- Check Angular compatibility for Node, TypeScript, and RxJS.
- Query package peer dependencies before forcing installs.
- Replace deprecated PrimeNG exports instead of externalizing missing paths.

## Query Data

Use for async demo data, caching, and server-state style examples.

- Provide TanStack Query once in `src/app/app.config.ts`.
- Keep demo service methods promise-based so they can be passed directly to `injectQuery`.
- Prefer query signals over manual component subscriptions.
- Pin `@tanstack/angular-query-experimental` to an exact patch version because it is experimental.

## Documentation

Use for README and skill updates.

- Keep README focused on commands, stack, layout, and working rules.
- Update the skill learning log when a new durable rule is discovered.
- Do not add extra docs unless they support the design-system workflow.
