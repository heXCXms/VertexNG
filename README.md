# PrimeNG Design System Workbench

Angular 21 + PrimeNG 21 workbench for building and validating a reusable PrimeNG-based design system.

The shared component wrappers live under `src/app/common`. Treat that folder as the design-system implementation area. The surrounding app is the documentation and testing workbench.

## Stack

- Angular `21.2`
- PrimeNG `21.1`
- PrimeUIX Aura theme through `@primeuix/themes`
- TanStack Angular Query for async demo data caching
- Tailwind CSS with `tw-` prefix
- Standalone Angular components and signal APIs

## Commands

Start the workbench:

```sh
npm start
```

Build for production:

```sh
npm run build
```

Run the default verification:

```sh
npm run check
```

Run tests when specs are present:

```sh
npm test
```

## Project Layout

- `src/app/common`: reusable UI component wrappers and shared resources.
- `src/app/component/all`: main design-system workbench page.
- `src/app/component/test`: isolated playground for experiments before promoting examples.
- `src/app/data`: deterministic demo data services for workbench scenarios.
- `.codex/skills/prime-ng-angular-components`: local Codex skill for this design-system repo.

## Working Rules

- Do not make broad changes inside `src/app/common` unless the task is explicitly about a shared component.
- Use the workbench pages to document behavior, variants, and integration examples.
- Keep examples realistic: forms, tables, overlays, navigation, loading states, validation, and empty states.
- Run `npm run build` before handing off production-facing changes.

## Angular Compatibility

Angular 21 requires Node `^20.19.0 || ^22.12.0 || ^24.0.0`, TypeScript `>=5.9.0 <6.0.0`, and RxJS `^6.5.3 || ^7.4.0`.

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
