# Decomposition

## Full-frame inventory

- Count top-level regions first.
- List cards, panels, controls, and repeated items inside each region.
- Write a tree, not loose prose.
- Record desktop/mobile assumptions, scroll containers, sticky areas, and overflow behavior.
- Identify repeated primitives and state variations before naming components.

## Map to repo primitives

- page shell -> existing app shell, route page, or workbench section
- framed content -> `ui-card` or unframed layout when cards are not semantically needed
- forms/static fields -> `ui-input`, `ui-textarea`, `ui-select`, `ui-dropdown`, `ui-autocomplete`, `ui-datepicker`, `ui-checkbox`, `ui-toggle`, `ui-radio`
- table/listing -> `ui-table`, `ui-virtual-scroller`, or existing workbench list pattern
- tabs -> `ui-tab` or `primeng-tabview-compat`
- dialogs/overlays -> `ui-dialog`, `ui-popover`, `ui-menu`
- status/identity -> `ui-chip`, `ui-avatar`, `ui-message`, `ui-skeleton`
- buttons/actions -> `ui-button`, `ui-split-button`
- dividers -> `ui-divider`

## Fidelity checkpoints

- layout: region count, grid columns, alignment, density, scroll behavior
- hierarchy: title sizes, section labels, primary/secondary text
- component fit: exact wrapper, composed wrappers, or missing primitive
- states: loading, empty, disabled, active, selected, validation, hover/focus
- responsive: collapse order, wrapping, min widths, overflow, touch target size

