# VertexNG Design System

Publishable Angular 22 standalone components built around Angular Material and Signal Forms.

## Install

```bash
npm install @vertexng/design-system @vertexng/design-system-types
```

Import components directly from the public entry point:

```ts
import { UiInputComponent, UiSelectComponent } from '@vertexng/design-system';
```

Build both packages with `npm run build:libs`. Generated packages are written to `dist/libs/design-system-types` and `dist/libs/design-system`.

The design-system package expects Angular, Angular Material, CDK, RxJS, and `@angular/forms` from the consuming application. Include the distributed token stylesheet once at application level.

```css
@import '@vertexng/design-system/styles';
```

## Validation

- `npm run check`: production application and template compilation
- `npm test -- --watch=false --browsers=ChromeHeadless`: component interaction tests
- `npm run test:e2e`: route, responsive, visual, and axe checks
- `npm run ds:validate`: architecture rules
- `npm run ds:api:check`: generated API metadata freshness

## Release checks

Both libraries include npm publication metadata and build as Angular partial-Ivy packages. Before publishing a version, run:

```bash
npm run build:libs
npm run test:unit
npm run test:e2e
npm run docs:capture
npm pack --dry-run ./dist/libs/design-system-types
npm pack --dry-run ./dist/libs/design-system
```

Publish `@vertexng/design-system-types` before `@vertexng/design-system` for the same version. Component maturity and review evidence are tracked in `docs/COMPONENT_STATUS.md`.
