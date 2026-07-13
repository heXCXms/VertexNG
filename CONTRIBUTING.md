# Contributing to VertexNG

VertexNG is a typed Angular design system. Changes must preserve component behavior, accessibility, Signal Forms integration, documentation examples, and theme consistency.

## Development

1. Create a focused branch from the current default branch.
2. Install dependencies with `npm ci`.
3. Run the workbench with `npm start`.
4. Keep shared behavior in `libs/design-system` and shared contracts in `libs/design-system-types`.
5. Add or update a focused documentation example for user-facing behavior.
6. Keep selectors and public APIs backward compatible unless the change is explicitly breaking.

## Verification

Run the checks relevant to the change:

```bash
npm run check
npm run build:libs
npm run ds:validate
npm run ds:api:check
npm test
```

Visual changes should also be checked in Light, Graphite, and Midnight themes at desktop and mobile widths.

## Pull Requests

- Explain the user-facing behavior and technical approach.
- List the routes and components affected.
- Include tests or explain why the change is presentation-only.
- Do not commit generated logs, screenshots, build output, credentials, or local environment files.
- Keep unrelated refactors out of the pull request.
