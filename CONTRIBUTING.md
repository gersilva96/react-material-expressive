# Contributing to Material Expressive

We welcome bug reports, improvements to accessibility and documentation,
and contributions that bring components closer to the Material 3 Expressive
specification.

## Getting started

Use Node.js 26 LTS for development. If you use nvm, run `nvm install`
after cloning to install and select the version in `.nvmrc`.

```bash
git clone https://github.com/gersilva96/material-expressive.git
cd material-expressive
npm ci
```

Run commands from the repository root and keep the single `package-lock.json`
there. npm links the core and both framework workspaces during installation.

- [Core](packages/core/README.md) holds the shared styles, tokens and framework-independent
  TypeScript modules. It is open source under MIT and private to npm. Test
  pure logic here without a DOM.
- [React](packages/react/README.md) owns components, hooks, keyboard interactions and its
  build. Import shared modules via `@material-expressive/core/<subpath>`.
  Keep the React package usable on its own, including its TypeScript types.
- [Vue](packages/vue/README.md) owns the Vue components, composables and
  binding behavior. Keep its runtime and declarations independent of React.
  Both adapters bundle the shared core.

## Documentation

Use the [root README](README.md) for project navigation. Each framework's
tracked README also appears on its npm page after that package is released.

| Framework | API guides | Package README | Index | Release notes |
| --- | --- | --- | --- | --- |
| React | [Guides](docs/components/) | [React](packages/react/README.md) | [Index](llms.txt) | [Changelog](CHANGELOG.md) |
| Vue | [Guides](docs/vue/components/) | [Vue](packages/vue/README.md) | [Index](packages/vue/llms.txt) | [Changelog](packages/vue/CHANGELOG.md) |

Update both adapters for shared API changes. Keep the examples, catalog and
index consistent with each package. Edit the canonical guides in the table.
The build copies them to the corresponding package.

## Commands

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run build`     | Build both packages, declarations, styles and guides |
| `npm test`          | Run release, API, core, React and Vue tests |
| `npm run test:core` | Run core tests in Node |
| `npm run test:react` / `npm run test:vue` | Run one adapter suite |
| `npm run typecheck` | Check all workspaces with TypeScript and vue-tsc |
| `npm run lint`      | ESLint (`--max-warnings=0`)                      |
| `npm run test:package` | Check both packages and their declarations after the build |
| `npm run parity:api -- --strict` | Check public exports, compound components and types across adapters |
| `npm run pack:dry` | Preview the React tarball |
| `npm pack --workspace=vue-material-expressive --ignore-scripts --dry-run` | Preview the Vue tarball after building |
| `npm run format`    | Prettier write                                   |

The React and Vue demos and Storybooks live in a separate showcase repository.
All commands above work from this public checkout alone.

## Project conventions

- **React 19 and Vue 3.5** use TypeScript. Components handle presentation
  and interaction. Applications own business logic and data fetching.
- **Precompiled CSS** comes from each adapter's `src/styles.css`. Edit
  shared tokens and classes in `packages/core/src/styles.css` and Tailwind
  mappings in `packages/core/src/theme.css`. Write full class names so the
  compiler can find them.
- **Accessibility is a requirement, not an extra.** Interactive components own
  their focus management, ARIA roles/names/states and keyboard support. Add
  tests for any a11y-relevant behavior.
- Icons and fonts are passed in by the consumer; the library bundles neither.

See [AGENTS.md](AGENTS.md) for the architecture and conventions, and
[FOUNDATIONS.md](FOUNDATIONS.md) for the authoritative M3 Expressive spec
values behind each component.

## Pull requests

1. Fork and branch from `main`.
2. Update the relevant framework guides and tests.
3. Make sure `npm run lint`, `npm run typecheck`, `npm test`,
   `npm run build`, `npm run test:package` and `npm run parity:api -- --strict` all pass.
4. Note any breaking change in the PR description so it can be captured in the
   affected package's changelog with a migration note.

Commit messages follow a lightweight [gitmoji](https://gitmoji.dev/) +
scope style (e.g. `♿️ Tooltip: announce content via aria-describedby`), but
clarity matters more than the exact format.

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By
participating you are expected to uphold it.
