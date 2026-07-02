---
name: ui-components
description: Use for existing `ui-*` wrapper APIs, composition, static field mockups, examples, and Angular Material wrapper selection.
---

# UI Components

Use this when the task depends on an existing wrapper under `libs/design-system/src/lib/material/components` or `libs/design-system/src/lib/custom/components`.

## When to use

Trigger this skill when the user asks how to use a wrapper, needs the right input/output pattern, composes a workbench page, or builds static UI that visually contains controls.

## Workflow

1. Identify the specific wrapper or visual primitive.
2. If the component is not obvious, read `references/component-selection.md`.
3. Inspect the wrapper folder and nearby examples before editing.
4. Prefer the wrapper's existing API over custom classes or local clones.
5. If the task is exploratory, use `apps/demo/src/app/component/test`; promote stable examples to `apps/demo/src/app/component/all`.

## References

- `references/component-selection.md`

## Rules

- Prefer existing `ui-*` wrappers over hand-rolled Material markup when a wrapper fits.
- Do not change shared wrapper APIs unless the task explicitly asks for shared component work.
- Keep wrapper inputs typed and defaulted.
- Use signal APIs (`input`, `output`, `model`, `computed`) in new wrapper work.
- Use PrimeIcons class names for icon inputs where nearby wrappers do.
- If code differs from guidance, trust code first and update guidance when the difference is durable.
