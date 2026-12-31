# Material Expressive

[![CI](https://github.com/gersilva96/material-expressive/actions/workflows/ci.yml/badge.svg)](https://github.com/gersilva96/material-expressive/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Material Expressive is a community implementation of **Material 3 Expressive
for the web**. It pairs components for each supported framework with shared
design tokens, styles and motion across React and Vue.

[React demo](https://react-material-expressive.vercel.app/) ·
[React Storybook](https://react-material-expressive-storybook.vercel.app/) ·
[React catalog](packages/react/README.md#component-catalog)

[Vue demo](https://vue-material-expressive.vercel.app/) ·
[Vue Storybook](https://vue-material-expressive-storybook.vercel.app/) ·
[Vue guides](docs/vue/components)

## Packages

| Workspace                         | What it contains                                                                 | Distribution                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [React](packages/react/README.md) | React 19 components, TypeScript declarations and precompiled styles              | [`react-material-expressive` on npm](https://www.npmjs.com/package/react-material-expressive) |
| [Vue](packages/vue/README.md) | Vue 3.5 components, TypeScript declarations and precompiled styles | [`vue-material-expressive` on npm](https://www.npmjs.com/package/vue-material-expressive) |
| [Core](packages/core/README.md)   | Design tokens, shared CSS, animation data and framework-independent calculations | Internal workspace bundled into each adapter                                             |

## Using Material Expressive

[Install the React package](packages/react/README.md#installation) and
import its stylesheet once. The [quickstart](packages/react/README.md#quickstart)
shows how to build a settings card with a switch and two buttons.
[Customize the theme](packages/react/README.md#theming) with CSS variables.

For [Vue 3.5](packages/vue/README.md#installation), install the package and import its stylesheet once in your app entry point.

```sh
npm install vue-material-expressive
```

```ts
import "vue-material-expressive/styles.css";
```

See the [Vue example](packages/vue/README.md#quickstart) and [component guides](docs/vue/components).

## How the pieces fit together

The core defines visual rules and reusable calculations. Each framework
owns rendering, state, focus and keyboard interaction. For example, the
[carousel layout](packages/core/src/carousel.ts) calculates tile sizes and
offsets. The [React carousel](packages/react/src/components/carousel/Carousel.tsx)
renders the items and handles scrolling and keyboard navigation.

- The [design guide](FOUNDATIONS.md) covers color, typography, shape,
  elevation, motion and interaction states.
- The [component matrix](material/components.md) maps the Material specification
  to the implementation and records known gaps.
- The [project index](llms.txt) and [Vue index](packages/vue/llms.txt) link to the component guides.
- The [React changelog](CHANGELOG.md) and [Vue changelog](packages/vue/CHANGELOG.md) track releases separately.

## Contributing

This repository uses npm workspaces and a single lockfile. Run these commands
from the repository root with the Node.js version in [`.nvmrc`](.nvmrc).

```sh
npm ci
npm test
npm run build
npm run test:package
```

Read the [contribution guide](CONTRIBUTING.md) for the full checks and
[AGENTS.md](AGENTS.md) for the workspace conventions.

## License

[MIT](LICENSE)
