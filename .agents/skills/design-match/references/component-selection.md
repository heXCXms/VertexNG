# Component Selection

## Lookup order

1. Find a nearby implemented workbench example in `apps/demo/src/app/component/all` or `apps/demo/src/app/component/test`.
2. Check wrapper folders in `libs/design-system/src/lib/material/components` and `libs/design-system/src/lib/custom/components`.
3. Read the matching `ui-components` reference when one exists.
4. Use Angular Material/CDK directly only when the wrapper does not exist or the task is explicitly exploring a new wrapper.
5. Use local Tailwind layout only when no component owns the visual primitive.

## Default mapping

- actions -> `ui-button`, `ui-split-button`
- autocomplete/dropdowns -> `ui-autocomplete`, `ui-dropdown`, `ui-select`, `ui-multi-select`, `ui-tree-select`
- text inputs -> `ui-input`, `ui-number`, `ui-password`, `ui-textarea`, `ui-editor`
- boolean/choice inputs -> `ui-checkbox`, `ui-checkbox-group`, `ui-radio`, `ui-radio-group`, `ui-toggle`, `ui-slider`
- dates -> `ui-datepicker`
- cards/structure -> `ui-card`, `ui-divider`, `ui-splitter`, `ui-stepper`
- data display -> `ui-table`, `ui-virtual-scroller`, `ui-tree-select`
- feedback -> `ui-message`, `ui-toast`, `ui-progress-bar`, `ui-skeleton`
- overlays/navigation -> `ui-dialog`, `ui-menu`, `ui-popover`, `ui-tab`
- media/identity -> `ui-avatar`, `ui-image`, `ui-chip`

## Decision rules

- Choose component inputs, severity, size, and variant before adding utility classes around a component.
- Do not draw fake inputs, selects, toggles, or tabs with generic divs when a wrapper exists.
- Prefer local composition over shared API changes unless the task explicitly asks for a reusable wrapper change.
- If the visual primitive is missing and broadly reusable, report it as a design-system gap.
