# Material Expressive

[![CI](https://github.com/gersilva96/react-material-expressive/actions/workflows/ci.yml/badge.svg)](https://github.com/gersilva96/react-material-expressive/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Material Expressive is a community implementation of **Material 3 Expressive
for the web**. It pairs components for each supported framework with shared
design tokens, styles and motion. React is the first supported framework.

[Explore the demo](https://react-material-expressive.vercel.app/) ·
[Try components in Storybook](https://react-material-expressive-storybook.vercel.app/) ·
[Browse the React catalog](packages/react/README.md#component-catalog)

## Packages

| Workspace                         | What it contains                                                                 | Distribution                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [React](packages/react/README.md) | React 19 components, TypeScript declarations and precompiled styles              | [`react-material-expressive` on npm](https://www.npmjs.com/package/react-material-expressive) |
| [Core](packages/core/README.md)   | Design tokens, shared CSS, animation data and framework-independent calculations | Internal workspace bundled into the React package                                             |

## Using Material Expressive

[Install the React package](packages/react/README.md#installation) and
import its stylesheet once. The [quickstart](packages/react/README.md#quickstart)
shows how to build a settings card with a switch and two buttons.
[Customize the theme](packages/react/README.md#theming) with CSS variables.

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
- The [documentation index for agents](llms.txt) links to the component guides.
- The [React changelog](CHANGELOG.md) tracks releases and migration notes.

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
