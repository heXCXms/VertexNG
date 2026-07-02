# Use Cases

## Workbench Shell

Use for navigation, page titles, global shell styles, and route behavior.

- Edit `apps/demo/src/app/app.component.*`, `apps/demo/src/app/app.routes.ts`, or `apps/demo/src/styles.css`.
- Keep the shell utilitarian and dense enough for repeated component review.
- Avoid marketing copy and decorative layout.
- Validate with `npm run build`.

## Component Demo

Use when a component already exists and needs examples.

- Prefer `apps/demo/src/app/component/test` for experimental states.
- Use `apps/demo/src/app/component/all` only for examples that represent stable design-system behavior.
- Include realistic states: loading, disabled, invalid, empty, long text, dense lists, and responsive layouts.
- Do not change wrapper implementation inside `libs/design-system` unless explicitly requested.

## Shared Component Wrapper

Use only when the user explicitly asks to change `libs/design-system` or `libs/design-system-types`.

- Inspect nearby wrappers first.
- Preserve `ui-*` selectors and `Ui*Component` class names.
- Use Angular Material and Angular CDK modules for implementation details.
- Prefer signal APIs and standalone component imports.
- Update workbench examples after API changes.

## Styling Tokens

Use for shared visual foundations outside component internals.

- Keep demo CSS variables in `apps/demo/src/styles.css` and reusable library variables in `libs/design-system/src/lib/styles`.
- Maintain both light and `.dark` values when adding tokens.
- Do not override Angular Material internals globally unless the behavior must apply everywhere.

## Migration

Use for Angular, Angular Material, Tailwind, or TypeScript upgrades.

- Run Angular migrations one major version at a time.
- Check Angular compatibility for Node, TypeScript, and RxJS.
- Query package peer dependencies before forcing installs.
- Replace deprecated Material/CDK exports instead of externalizing missing paths.

## Query Data

Use for async demo data, caching, and server-state style examples.

- Provide TanStack Query once in `apps/demo/src/app/app.config.ts`.
- Keep demo service methods promise-based so they can be passed directly to `injectQuery`.
- Prefer query signals over manual component subscriptions.
- Pin `@tanstack/angular-query-experimental` to an exact patch version because it is experimental.

## Documentation

Use for README and skill updates.

- Keep README focused on commands, stack, layout, and working rules.
- Update the skill learning log when a new durable rule is discovered.
- Update `.agents` skills when the change affects agent behavior, design matching, styling, component selection, self-review, or learning workflow.
- Run `npm run agent:check-skills` after `.agents/skills` changes.
- Do not add extra docs unless they support the design-system workflow.

## Agent Guidance

Use for local agent setup, skill routing, learning loops, and quality checks.

- Keep portable agent rules in `.agents/skills`.
- Keep Codex entry-point routing in `.codex/skills/angular-signal-form-design-system`.
- Do not import Alex frontend Jira, Nx library, domain-service, or app-specific guidance unless this repo gains the same architecture.
- Prefer adapting rules to this repo's Angular CLI + Material workbench shape.
- Validate with `npm run agent:check-skills`.
