# Contributing to Material Expressive

We welcome bug reports, improvements to accessibility and documentation,
and contributions that bring components closer to the Material 3 Expressive
specification.

## Getting started

Use Node.js 26 LTS for development. If you use nvm, run `nvm install`
after cloning to install and select the version in `.nvmrc`.

```bash
git clone https://github.com/gersilva96/react-material-expressive.git material-expressive
cd material-expressive
npm ci
```

Run commands from the repository root and keep the single `package-lock.json`
there. npm links both workspaces during installation.

- [Core](packages/core/README.md) holds the shared styles, tokens and framework-independent
  TypeScript modules. It is open source under MIT and private to npm. Test
  pure logic here without a DOM.
- [React](packages/react/README.md) owns components, hooks, keyboard interactions and its
  build. Import shared modules via `@material-expressive/core/<subpath>`.
  Keep the React package usable on its own, including its TypeScript types.

## Documentation

Use the [root README](README.md) for project navigation. Edit each
workspace's README in place. The React README also appears on npm.
When you change a React component, update its [API guide](docs/components/).
Keep the [React catalog](packages/react/README.md#component-catalog) and
[agent index](llms.txt) in sync with those guides.

## Commands

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run build`     | Build `packages/react/dist/` and stage package docs |
| `npm test`          | Run release checks, core tests and React tests |
| `npm run test:core` | Run core tests in Node |
| `npm run typecheck` | `tsc --noEmit`                                   |
| `npm run lint`      | ESLint (`--max-warnings=0`)                      |
| `npm run test:package` | Verify package files after the build |
| `npm run pack:dry` | Preview the React tarball |
| `npm run format`    | Prettier write                                   |

The React demo and Storybook live together in a separate showcase repository.
All commands above work from this public checkout alone.

## Project conventions

- **React 19**, TypeScript, no runtime framework dependencies. Components are
  presentational and controllable — no business logic or data fetching.
- **Precompiled CSS** built from `packages/react/src/styles.css`. Edit shared
  tokens and classes in `packages/core/src/styles.css` and the Tailwind
  mappings in `packages/core/src/theme.css`. Use full Tailwind class literals (the compiler
  scans for them); never concatenate partial class names.
- **Accessibility is a requirement, not an extra.** Interactive components own
  their focus management, ARIA roles/names/states and keyboard support. Add
  tests for any a11y-relevant behavior.
- Icons and fonts are passed in by the consumer; the library bundles neither.

See [AGENTS.md](AGENTS.md) for the architecture and conventions, and
[FOUNDATIONS.md](FOUNDATIONS.md) for the authoritative M3 Expressive spec
values behind each component.

## Pull requests

1. Fork and branch from `main`.
2. Keep changes focused; update the relevant `docs/components/*.md` and add or
   update tests.
3. Make sure `npm run lint`, `npm run typecheck`, `npm test`,
   `npm run build` and `npm run test:package` all pass.
4. Note any breaking change in the PR description so it can be captured in the
   [CHANGELOG](CHANGELOG.md) with a migration note.

Commit messages follow a lightweight [gitmoji](https://gitmoji.dev/) +
scope style (e.g. `♿️ Tooltip: announce content via aria-describedby`), but
clarity matters more than the exact format.

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By
participating you are expected to uphold it.
