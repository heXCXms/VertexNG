<div align="center">
  <img src="libs/design-system/src/lib/assets/icons/brand-mark.svg" width="88" height="88" alt="VertexNG logo">

  # VertexNG

  **A production-focused Angular design system built for Signal Forms.**

  Angular Material foundations, typed component APIs, enterprise interaction patterns, and a dedicated documentation workbench.

  ![Angular](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript&logoColor=white)
  ![Nx](https://img.shields.io/badge/Nx-23-143055?logo=nx&logoColor=white)
  ![License](https://img.shields.io/badge/license-MIT-a3e635)
</div>


> [!NOTE]
> VertexNG is available on npm as `@vertexng/design-system` and `@vertexng/design-system-types`. The source repository is now public, and feedback, issues, and contributions are welcome.


## Why VertexNG

VertexNG provides a consistent Angular component layer for teams building dense, data-driven applications. It keeps Angular Material behavior and accessibility while exposing focused APIs designed around standalone components, signals, and Angular Signal Forms.

- **Signal Forms first**: form wrappers accept typed signal fields rather than `FormControl`.
- **Enterprise-ready controls**: forms, filters, data display, feedback, navigation, layout, and overlays.
- **Material-backed behavior**: keyboard handling, focus management, overlays, and accessibility use proven Angular Material foundations.
- **Typed integration**: shared option, document, table, menu, and mapper contracts live in a separate types package.
- **Three production themes**: Light, Graphite, and Midnight use shared semantic tokens.
- **Living documentation**: every route combines an interactive example, source snippets, and generated API tables.
- **QA-oriented workbench**: responsive layouts and isolated examples make regressions visible before release.

## Component Coverage

| Area | Components |
| --- | --- |
| Forms | Input, number, password, OTP, phone, textarea, editor, checkbox, radio, toggle, slider, rating, signature |
| Selection | Select, dropdown, multi-select, tree-select, autocomplete, select-search, segmented control, transfer list |
| Date and time | Datepicker, date range, date-time range, time picker |
| Workflows | File upload, color picker, filter builder, control group |
| Data display | Table, virtual scroller, tree, list, image, gallery, avatar, chip, badge, empty state, icon |
| Feedback | Toast, message, inline banner, progress bar, spinner, skeleton, loading overlay |
| Layout and navigation | Card, accordion, divider, splitter, stepper, tabs, breadcrumb, paginator |
| Overlays | Dialog, confirmation, drawer, menu, popover, tooltip |

## Quick Start

### Install

```bash
npm install @vertexng/design-system @vertexng/design-system-types
```

Load the shared semantic tokens once in the application stylesheet:

```css
@import '@vertexng/design-system/styles';
```

### Requirements

- Node.js `^20.19.0 || ^22.12.0 || ^24.0.0`
- npm `>=10`
- Angular `22`

### Run the workbench

```bash
git clone https://github.com/heXCXms/VertexNG.git
cd VertexNG
npm ci
npm start
```

Open `http://localhost:4200/design-system`.

### Build the libraries

```bash
npm run build:libs
```

The package outputs are written to:

```text
dist/libs/design-system-types
dist/libs/design-system
```

## Signal Forms Example

```ts
import { Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiInputComponent } from '@vertexng/design-system';

@Component({
  standalone: true,
  imports: [UiInputComponent],
  template: `
    <ui-input
      [control]="profileForm.fullName"
      label="Full name"
      autocomplete="name"
      [showClear]="true"
    />
  `
})
export class ProfileEditorComponent {
  private readonly model = signal({ fullName: '' });

  protected readonly profileForm = form(this.model, path => {
    required(path.fullName, { message: 'Full name is required' });
  });
}
```

Component selectors remain intentionally compact and framework-neutral:

```html
<ui-button label="Save" />
<ui-select [control]="form.status" [options]="statusOptions" />
<ui-toast position="top-right" />
```

## Packages

| Package | Responsibility |
| --- | --- |
| `@vertexng/design-system` | Standalone components, services, themes, styles, and icon registry |
| `@vertexng/design-system-types` | Shared interfaces, mappers, models, and utility types |

## Workspace

```text
apps/demo/                  Documentation and QA workbench
libs/design-system/         Reusable VertexNG components and styles
libs/design-system-types/   Shared contracts and mapping utilities
e2e/                        Browser and accessibility coverage
scripts/                    Architecture and API validation
docs/                       Migration and engineering documentation
```

## Quality Commands

```bash
npm run check          # Compile and validate the demo
npm run build          # Production workbench build
npm run build:libs     # Package both libraries
npm run ds:validate    # Enforce design-system architecture rules
npm run ds:api:check   # Verify generated API documentation is current
npm run test:unit      # Run focused component interaction regressions
npm run test:a11y      # Run the route and theme accessibility matrix
npm run test:visual    # Compare priority desktop and mobile baselines
npm run test:e2e       # Run responsive, accessibility, and visual browser QA
```

## Themes and Icons

VertexNG uses semantic CSS tokens rather than component-specific palettes. Theme values are defined in `apps/demo/src/styles.css`, while reusable library tokens live under `libs/design-system/src/lib/styles`.

Icons are resolved through the centralized VertexNG registry. The workbench uses local SVG assets and Lucide icons instead of PrimeIcons.

## Documentation

- [Library usage](libs/design-system/README.md)
- [PrimeNG migration](docs/MIGRATION.md)
- [Component maturity and QA evidence](docs/COMPONENT_STATUS.md)
- [Complete 60-page component gallery](docs/COMPONENT_GALLERY.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- **Engineering article:** [Building VertexNG: A Signal-First Angular Design System for Enterprise Applications](https://medium.com/@msuthar.work/building-vertexng-a-signal-first-angular-design-system-for-enterprise-applications-936900d58bc0)

## Status

VertexNG is under active development. APIs may change before the first stable release. Review generated API tables and migration guidance before integrating it into another application.

The `0.1.2` component package is 281 KB compressed and 2.1 MB unpacked. Published source maps are excluded while application source and type declarations remain available, cutting the tarball by about 48% from `0.1.1`.


## Community & Contributions

VertexNG is now public! If you're interested in the project, feel free to explore the code, try out the components, and share your feedback.

I'm still working on improving the library, so feedback from other developers is always welcome.

- Found a bug? [Open an issue](https://github.com/heXCXms/VertexNG/issues).
- Have an idea for a new component or improvement? I'd love to hear it.
- Want to contribute? Pull requests are welcome. Please check the [Contributing Guide](CONTRIBUTING.md) before submitting.
- Have a question? You can reach me at [msuthar.work@gmail.com](mailto:msuthar.work@gmail.com).

Whether you use VertexNG, report an issue, or contribute something, thanks for taking the time to check it out.

## Support VertexNG

I work on VertexNG independently in my spare time. If you find it useful and would like to support its development, you can buy me a coffee.

It helps me spend more time working on the library, fixing issues, improving existing components, and adding new features.

There's no pressure at all. Using the library, giving feedback, and sharing it with other developers are already great ways to support the project.

<div align="center">

  <a href="https://www.buymeacoffee.com/msuthar">
    <img
      src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
      alt="Buy Me a Coffee"
      width="200"
    />
  </a>

  <p>Thanks for stopping by and supporting my work! ❤️</p>

</div>

---

## License

Licensed under the [MIT License](LICENSE).
