
# Contributing to VertexNG

Thanks for your interest in contributing to VertexNG!

VertexNG is a typed Angular design system. Changes should preserve component behavior, accessibility, Signal Forms integration, documentation examples, and theme consistency.

## Development

1. Create a focused branch from the current default branch.
2. Install dependencies with `npm ci`.
3. Run the workbench with `npm start`.
4. Keep shared behavior in `libs/design-system` and shared contracts in `libs/design-system-types`.
5. Add or update a focused documentation example for user-facing behavior.
6. Keep selectors and public APIs backward compatible unless the change is explicitly breaking.

## Verification

Run the checks relevant to your changes:

```bash
npm run check
npm run build:libs
npm run ds:validate
npm run ds:api:check
npm run test:unit
```

For changes involving accessibility, visual behavior, or browser interactions, also run the relevant checks:

```bash
npm run test:a11y
npm run test:visual
npm run test:e2e
```

Visual changes should be checked in Light, Graphite, and Midnight themes at desktop and mobile widths.

## Reporting Issues

If you find a bug or have an idea for an improvement, please check existing issues before opening a new one.

When reporting a bug, include:

- Steps to reproduce the issue.
- Expected and actual behavior.
- Angular and VertexNG versions.
- A code example or screenshot, if helpful.

[Open an issue](https://github.com/heXCXms/VertexNG/issues).

## Pull Requests

- Explain the user-facing behavior and technical approach.
- List the routes and components affected.
- Include tests or explain why they are not applicable.
- Update documentation when public APIs or component behavior changes.
- Do not commit generated logs, screenshots, build output, credentials, or local environment files.
- Keep unrelated refactors out of the pull request.

Thanks for helping improve VertexNG!
