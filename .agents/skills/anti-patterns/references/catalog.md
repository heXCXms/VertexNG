# Anti-Patterns Catalog

Use this as the repo-wide wrong-vs-right reference. Check only categories relevant to the current task.

## Angular API

| Avoid | Prefer |
| --- | --- |
| Adding NgModules | Standalone components and standalone imports |
| Constructor injection in new code | `inject()` |
| Untyped `@Input()` / `@Output()` patterns in new wrappers | `input()`, `input.required()`, `output()`, `model()` |
| `*ngIf` / `*ngFor` in new Angular templates | `@if` / `@for` |
| Calling heavy helper methods from templates | Precomputed fields, signals, or `computed()` |

## Type System

| Avoid | Prefer |
| --- | --- |
| `any` and `as any` | Proper types or `unknown` with narrowing |
| Broad object shapes for wrapper APIs | Narrow exported union/interface types |
| Optional chains hiding missing model fields | Fix the model or mapper contract |

## Styling

| Avoid | Prefer |
| --- | --- |
| Unprefixed Tailwind classes | `tw-` prefixed utilities |
| Raw component colors for theme-sensitive UI | Tokens in `apps/demo/src/styles.css` or `libs/design-system/src/lib/styles` with light and `.dark` values |
| One-off decorative palettes | Existing status/severity APIs, Material theme, and design-system tokens |
| Broad `::ng-deep` overrides | Wrapper inputs, local classes, or scoped minimal CSS |
| Arbitrary spacing without reason | Tailwind scale and nearby workbench patterns |

## Components

| Avoid | Prefer |
| --- | --- |
| Hand-rolled inputs, selects, tabs, or buttons | Existing `ui-*` wrappers |
| Editing shared libraries for a local demo need | Compose locally in `apps/demo/src/app/component/test` |
| Breaking shared wrapper input names casually | Additive, typed API changes only when explicitly requested |
| Demo states that show only the happy path | Loading, disabled, invalid, empty, long text, and responsive states |

## State And Data

| Avoid | Prefer |
| --- | --- |
| Manual subscriptions for server-state demos | TanStack Query patterns already in `apps/demo/src/app/data` |
| Demo data mixed into components | Services and deterministic data under `apps/demo/src/app/data` |
| Multiple owners writing the same form/control state | One owner with typed events or models |

## General Discipline

| Avoid | Prefer |
| --- | --- |
| Unrelated refactors bundled into a task | Scoped edits and separate follow-up notes |
| Reverting user changes in dirty files | Work around them or ask only if blocked |
| Comments that restate code | Comments only for non-obvious reasons |
| Adding a new abstraction used once | Match nearby patterns until repetition is real |
| Skipping validation silently | Report the command run or why it was skipped |
