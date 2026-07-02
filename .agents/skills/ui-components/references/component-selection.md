# Component Selection

Existing wrappers live in `libs/design-system/src/lib/material/components` and `libs/design-system/src/lib/custom/components`.

## Common mappings

- action button -> `ui-button`
- split action -> `ui-split-button`
- card/panel -> `ui-card`
- text field -> `ui-input`
- textarea -> `ui-textarea`
- number field -> `ui-number`
- password -> `ui-password`
- rich text -> `ui-editor`
- date -> `ui-datepicker`
- checkbox -> `ui-checkbox`, `ui-checkbox-group`
- radio -> `ui-radio`, `ui-radio-group`
- switch -> `ui-toggle`
- select/dropdown -> `ui-select`, `ui-dropdown`, `ui-multi-select`, `ui-tree-select`
- autocomplete -> `ui-autocomplete`
- table -> `ui-table`
- large list -> `ui-virtual-scroller`
- status chip -> `ui-chip`
- avatar/image -> `ui-avatar`, `ui-image`
- modal -> `ui-dialog`
- contextual menu -> `ui-menu`
- popover -> `ui-popover`
- tabs -> `ui-tab`, `ui-tab-view-compat`
- divider -> `ui-divider`
- loading -> `ui-skeleton`, `ui-progress-bar`
- messages/toasts -> `ui-message`, `ui-toast`
- layout widgets -> `ui-splitter`, `ui-stepper`

## Selection rules

- Use the component that owns the interaction model, then wrap it in layout utilities.
- Static/mock fields should still use the relevant wrapper in disabled or readonly mode when practical.
- If two wrappers seem plausible, inspect existing examples before choosing.
- If no wrapper exists, use Angular Material/CDK directly only in a local demo or as part of creating a new wrapper.
