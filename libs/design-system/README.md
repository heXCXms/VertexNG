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

## Validation

- `npm run check`: production application and template compilation
- `npm test -- --watch=false --browsers=ChromeHeadless`: component interaction tests
- `npm run test:e2e`: route, responsive, visual, and axe checks
- `npm run ds:validate`: architecture rules
- `npm run ds:api:check`: generated API metadata freshness
