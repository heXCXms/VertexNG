# Component Status

Component maturity is exported as `DESIGN_SYSTEM_COMPONENT_STATUS` from the types package.

- `stable`: established public API and existing workbench coverage.
- `beta`: new public API that is compiled, documented, and tested but may receive additive refinements.
- `deprecated`: retained only for a documented migration window.

The new accordion, badge, breadcrumb, confirm, date-time range, empty state, inline banner, list, loading overlay, paginator, rating, segmented control, signature, spinner, tooltip, transfer list, and tree components are currently `beta`.

Review flags are evidence-based rather than release-wide claims:

- `accessibilityReviewed`: the component's route is included in the automated axe matrix.
- `mobileReviewed`: every documented route passes the desktop and mobile overflow contract.
- `behaviorTested`: a focused unit or interaction regression covers the component.
- `visualRegressionTested`: the component is represented by a committed Playwright baseline.
- `alexCompatible`: its public contract has a documented Alex migration path or adapter.

Run `npm run test:unit`, `npm run test:a11y`, and `npm run test:visual` before promoting a component. The architecture validator also fails when a public `ui-*` selector is missing from this registry or stale metadata remains after a removal.

`ui-command-menu`, `ui-context-menu`, `ui-timeline`, and `ui-bottom-sheet` are intentionally outside the current release scope.
