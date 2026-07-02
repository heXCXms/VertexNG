# Tokens and Layout

## Color rules

- page/surface backgrounds -> `--ds-surface-ground`, `--ds-surface-card`, or Material surface tokens
- borders -> `--ds-border` or Material outline tokens
- text -> `--ds-text`, `--ds-text-muted`, or Material text tokens
- brand/accent -> `--ds-primary`, `--primary-color`, or Material theme colors
- status -> existing severity/status APIs first, then `--ds-success`, `--ds-danger`, `--ds-warning`
- avoid raw hex in component code unless creating or updating a token

## Tailwind rules

- This repo uses the `tw-` prefix.
- Prefer scale utilities such as `tw-gap-2`, `tw-gap-3`, `tw-gap-4`, `tw-p-3`, `tw-p-4`, and stable width/min-width utilities.
- Use arbitrary values only when a nearby pattern already uses the value or fidelity requires it.

## Typography

Use the repo scale from `tailwind.config.js`:

- `tw-text-xs`
- `tw-text-sm`
- `tw-text-base`
- `tw-text-lg`
- `tw-text-3xl`, `tw-text-4xl`, or `tw-text-5xl` only for page-level moments that justify display type

## Layout

- Define stable dimensions for boards, toolbars, tables, icon buttons, and repeated tiles.
- Keep dense operational screens scannable.
- Avoid nested cards and decorative page-section cards.
- Use responsive grid/flex with explicit overflow behavior for long text and action rows.
