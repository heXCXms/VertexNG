---
name: design-match
description: Use when a screenshot, Figma URL, wireframe, or visual mock needs to be reproduced in this Angular Signal Form Design System workbench.
---

# Design Match

Use this for visual-match tasks. The goal is to translate a reference into existing Material-backed wrappers, Tailwind utilities, and repo tokens before writing custom UI.

## When to use

Trigger this skill for screenshot-to-code, Figma-to-code, wireframe reproduction, and UI polish that must match an external visual reference.

## Workflow

1. Run the input gate in `references/input-gate.md`.
2. Build the visual decomposition with `references/decomposition.md`.
3. Build the component reuse map with `references/component-selection.md`.
4. Map colors, typography, spacing, and layout with `references/tokens-and-layout.md`.
5. Grep existing wrappers and workbench pages before building anything new.
6. Summarize the handoff from `references/handoff.md`; proceed when the path is low-risk, and stop only for missing assets, unclear requirements, or shared API changes.
7. After coding, compare implementation against the reference and report unresolved fidelity gaps.

## References

- `references/input-gate.md`
- `references/decomposition.md`
- `references/component-selection.md`
- `references/tokens-and-layout.md`
- `references/handoff.md`

## Rules

- Do not code before decomposing the visual into repo primitives.
- Use existing `ui-*` wrappers before custom markup.
- Use Tailwind `tw-` utilities for layout, spacing, responsive behavior, borders, overflow, and alignment.
- Use component CSS only for host layout, pseudo-elements, or scoped overrides that utilities cannot express cleanly.
- Use `apps/demo/src/styles.css` and `libs/design-system/src/lib/styles` tokens before introducing raw colors.
- Report missing design-system primitives instead of silently cloning a shared component.
