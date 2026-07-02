---
name: styling
description: Use for Tailwind, CSS, responsive layout, theme tokens, Angular Material theme overrides, or visual polish in this workbench.
---

# Styling

Use this when writing CSS, global tokens, Tailwind classes, or Angular Material visual overrides.

## When to use

Trigger this skill for Tailwind utility work, component CSS changes, `apps/demo/src/styles.css` or library token updates, palette decisions, responsive layout, and Angular Material theme polish.

## Repo Styling Model

- Tailwind is configured in `tailwind.config.js` with prefix `tw-`.
- Demo-level global tokens live in `apps/demo/src/styles.css`; reusable library tokens live in `libs/design-system/src/lib/styles`.
- Light theme values live in `:root`.
- Dark theme values live under `.dark`.
- Angular Material theme CSS is loaded from `apps/demo/src/styles.css`; app providers live in `apps/demo/src/app/app.config.ts`.

## Rules

- Use `tw-` prefixed utilities; unprefixed Tailwind classes will not compile.
- Use semantic tokens from `apps/demo/src/styles.css` and `libs/design-system/src/lib/styles` before raw colors.
- When adding a token, add both `:root` and `.dark` values when the token is theme-sensitive.
- Prefer existing wrapper inputs and status/severity APIs before custom colors.
- Keep component CSS thin; use it for host layout, pseudo-elements, or scoped overrides only.
- Do not use broad `::ng-deep` selectors for normal UI refinements.
- Fix flex/grid overflow at the shrinkable child, commonly with `tw-min-w-0` plus truncation on the text element.
- Keep text inside buttons, tiles, and controls from resizing or shifting the layout.
