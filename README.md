# Angular Signal Form Design System

Angular 22 + Angular Material 22 workbench for building and validating a reusable signal-first form design system.

The shared component wrappers live under `libs/design-system`. Treat that folder as the design-system implementation area. The surrounding app is the documentation and testing workbench.

## Stack

- Angular `22.0`
- Angular Material `22.0`
- Angular Material prebuilt theme
- TanStack Angular Query for async demo data caching
- Tailwind CSS with `tw-` prefix
- Standalone Angular components and signal APIs

## Commands

Start the workbench:

```sh
npm start
```

Equivalent Nx command:

```sh
npm run nx -- serve demo
```

Build for production:

```sh
npm run build
```

Equivalent Nx command:

```sh
npm run nx -- build demo
```

Run the default verification:

```sh
npm run check
```

Validate local agent skills:

```sh
npm run agent:check-skills
```

List pending agent learning notes:

```sh
npm run agent:learn -- list
```

Run tests when specs are present:

```sh
npm test
```

## Project Layout

- `apps/demo`: single demo application that showcases the design-system examples.
- `libs/design-system`: reusable UI component wrappers organized into `material` and `custom` areas.
- `libs/design-system-types`: shared interfaces, models, mappers, helpers, and utilities.
- `libs/design-system/src/lib/assets`: reusable SVG assets and the centralized icon registry.
- `nx.json` and each `project.json`: Nx project graph and task metadata.
- `apps/demo/src/app/component/all`: main design-system workbench page.
- `apps/demo/src/app/component/test`: isolated playground for experiments before promoting examples.
- `apps/demo/src/app/data`: deterministic demo data services for workbench scenarios.
- `.codex/skills/angular-signal-form-design-system`: local Codex skill for this design-system repo.
- `.agents`: repo-local agent workflows for design matching, styling, wrapper selection, self-review, and self-learning.

## Working Rules

- Do not make broad changes inside `libs/design-system` or `libs/design-system-types` unless the task is explicitly about reusable library behavior.
- Use the workbench pages to document behavior, variants, and integration examples.
- Keep examples realistic: forms, tables, overlays, navigation, loading states, validation, and empty states.
- Run `npm run build` before handing off production-facing changes.

## Angular Compatibility

Angular 22 requires Node `^20.19.0 || ^22.12.0 || ^24.0.0`, TypeScript `>=6.0.0 <6.1.0`, and RxJS `^6.5.3 || ^7.4.0`.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

