# Material Expressive Core

The shared core supplies styles and calculations for the framework packages
in [Material Expressive](../../README.md). It lives in this MIT repository as
the internal `@material-expressive/core` workspace. npm links it during
development. Applications install a framework package such as
[Material Expressive for React](../react/README.md), or [Material Expressive for Vue](../vue/README.md). Each adapter bundles the core.

## Shared sources

| Module                                          | Responsibility                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| [`styles.css`](src/styles.css)                  | Runtime tokens for light and dark themes, component styles, motion and reduced motion |
| [`theme.css`](src/theme.css)                    | Tailwind v4 mappings from utility names to Material tokens                            |
| [`carousel`](src/carousel.ts)                   | Tile pitch, sizing limits and directional translations for rounded masks             |
| [`dates`](src/dates.ts)                         | Calendar grids, cursor movement, range transitions, boundaries and local formats      |
| [`navigation`](src/navigation.ts)               | Active routes and explicit selection overrides                                        |
| [`sliders`](src/sliders.ts)                     | Sizes, logical geometry, stop placement and range constraints                         |
| [`shapes`](src/shapes.ts)                       | Radial outlines, SVG paths and perimeter calculations                                 |
| [`options`](src/options.ts)                     | Enabled option lookup, initial highlight and wrapping movement                        |
| [`scroll-field`](src/scroll-field.ts)           | Wheel positions, loop boundaries, row scaling and direct input matching               |
| [`time`](src/time.ts)                           | Hour cycles, period conversion, dial geometry and keyboard steps                      |
| [`popover`](src/popover.ts)                     | Overlay placement, size limits, alignment and flipping from measured rectangles       |
| [`progress`](src/progress.ts)                   | Linear and circular progress geometry, gaps, wave paths and phases                    |
| [`loading-indicator`](src/loading-indicator.ts) | Generated SVG keyframes and timing data                                               |

## Integrating a framework

Import individual [workspace exports](package.json) and include the
implementation and types in the framework package. For example, the
[React date picker](../react/src/components/date-picker/_Calendar.tsx)
uses the shared calendar grid.

```ts
import {buildMonthMatrix} from "@material-expressive/core/dates";

// February 2024, with Monday as the first day of the week.
const days = buildMonthMatrix(2024, 1, 1);
```

Keep shared TypeScript independent of the DOM and framework runtimes.
The framework renders the grid, labels its controls and handles focus.

For styles, import Tailwind before the shared stylesheet and register the
framework's own source paths. See the [React stylesheet](../react/src/styles.css)
and [build configuration](../react/tsup.config.ts) for an example.

## Development

Run these commands from the repository root.

```sh
npm ci
npm run test:core
npm run typecheck
```

After a shared change, run the [full checks](../../CONTRIBUTING.md) for
every consuming package. For loading indicator changes, edit the
[generator](scripts/gen-loading-indicator.mjs) and run
`npm run generate:indicator -w @material-expressive/core` to regenerate the
data file.

See the [design foundations](../../FOUNDATIONS.md) and [MIT license](../../LICENSE).
