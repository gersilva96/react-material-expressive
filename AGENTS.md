# AGENTS.md — Material Expressive

This guide covers the Material Expressive monorepo. Keep shared design
decisions in the core and framework-specific behavior in each adapter.
`CLAUDE.md` points here.

## Start here

- [Project overview](README.md) — package map and entry points.
- [React guide](packages/react/README.md) — npm installation, usage, themes,
  icons, media, localization, exports and component catalog.
- [Vue guide](packages/vue/README.md) — npm installation, Nuxt, slots and bindings.
- [Core guide](packages/core/README.md) — shared modules and adapter boundaries.
- [Project index](llms.txt) and [Vue index](packages/vue/llms.txt) — package and component guides.
- [material/](material/README.md) — official family matrix and source change checks.
- [FOUNDATIONS.md](FOUNDATIONS.md) — the authoritative M3 sources and the
  cross-cutting foundations (tokens, state layers, motion, elevation, type).
- [docs/components/](docs/components) — per-component API, variants, spec
  values and accepted gaps. **This is where per-component detail lives.**

## Architecture

This public MIT repository uses npm workspaces. The root owns shared tooling,
CI, documentation and the single lockfile. Both the root and `packages/core`
set `private: true` to prevent npm publication. `packages/react` produces `react-material-expressive`. The independent
`packages/vue` workspace produces `vue-material-expressive`. Keep each
repository URL and consumer entry point stable. Run npm scripts from the repository root.

### Shared core

- `packages/core/src` owns the design tokens, shared component CSS, motion,
  raw Tailwind theme and pure calculations for dates, carousel layout,
  navigation, sliders and progress geometry. Keep shared code independent
  of React, Vue, the DOM and other runtime packages. Test it in Node.
- Use core dates for calendar navigation, range selection and cell limits.
  Keep invalid text drafts and focus in the adapter. Pass plain dimensions to
  core popover placement and render shared progress paths with adapter markup.
- Keep slider geometry in logical percentages. Adapters apply native range
  inputs, orientation, touch feedback and CSS clipping to the shared layout.
- Keep carousel snap positions, sizing bounds, crop interpolation and RTL
  mask geometry in the core. A snap advances one large tile plus its gap.
  Reserve preview space at the end of the track. React translates two fixed
  rounded clips and an unscaled media layer using the same offsets for native
  scroll timelines and the scroll-event fallback.
- Declare explicit subpaths in `packages/core/package.json`. npm links
  `@material-expressive/core` locally. Adapters import individual subpaths,
  bundle the code and types, and compile the shared CSS with their own
  source paths. Never require a separate core install or re-export its
  internal modules through a consumer barrel.
- Every framework owns its rendering, hooks or reactive state, event
  handling, focus management and accessible markup. Reuse the shared
  tokens and algorithms. Keep regressions for shared behavior in
  `packages/core/test` and interaction tests with each adapter.
- Regenerate `packages/core/src/loading-indicator.ts` from its script. Never
  hand-edit it. The generator also writes previews to a temporary directory.

### Vue workspace

- For dates without a supplied locale, use the same fallback on the server
  and during hydration. After mount, use the browser locale for formatting,
  hints and parsing. Keep a supplied locale stable across both renders.
- Use explicit CSS units for dimensions in native Vue style objects. In
  isolated contrast tests, set the host background and foreground to the
  corresponding surface tokens and wait for entry motion to settle.

- Preserve strict Node 20 installs in CI. The root override scopes nopt 9 to
  js-beautify 2.0.3 in the Vue test tooling. Its default CLI dependency needs
  Node 22 or newer. Recheck the override when updating Vue Test Utils.

- Vue 3.5 uses SFCs and native Vue TSX render functions. Keep setup state per
  instance. Internal composables normalize slots and models and schedule DOM
  work after mount and patch. Use `useId`, scoped providers and Teleport.
  Keep explicit keys in dynamic collections and pass children as slots.
- In Vue TSX, including spread objects, use hyphenated SVG presentation
  attributes such as `stroke-linecap` and `stroke-width`. Keep native HTML
  form defaults intact. Binding `checked={undefined}` before spreading
  `defaultChecked` changes native radio initialization and reset behavior.
- Vue props and slots can outlive the surface that renders them. Keep the
  caller's VNodes unmounted. The control boundary copies renderable inputs.
  Use `copyContent` for content inside data records (such as tab panels)
  or when the same content is rendered twice. Preserve props, keys, refs
  and the identity of ordinary data arrays. Handle keyboard and focus events
  on teleported content as well as its trigger.
- Test repeated openings with `createSSRApp` after a complete exit, using the
  same content on every cycle. Check icons and actions, focus, timers and
  hydration warnings. Run `npm run test:vue -- repeatedContent Reopen` for
  the regression cases. A client-only mount can miss detached DOM references.
- See [the Vue guide](packages/vue/README.md). Edit the canonical guides in
  `docs/vue/components`. Never edit generated files under `packages/vue/docs`,
  `.types` or `dist`. Test every new root in the public example registry.
- Run `npm run test:vue`, `npm run build:vue`, `npm run test:package:vue`
  and the adapter checks below. Vite bundles private core subpaths with Vue
  external. vue-tsc and Rollup build both declaration entries.
- `npm run build`, `npm test` and `npm run test:package` cover both
  frameworks. The React-only commands are `build:react`, `test:react`
  and `test:package:react`. Keep React release archives isolated.
- To rehearse Vue, run `npm pack --workspace=vue-material-expressive --ignore-scripts --pack-destination "$TMPDIR"` after the build and checks.
  Use the [Vue changelog](packages/vue/CHANGELOG.md) and the `vue-vX.Y.Z` tag
  prefix. A version bump on main triggers `vue-release.yml` for npm staging.
  Check the stage-only trusted publisher for Vue separately from React.
  Verify any existing stage before retrying. Approval is a manual maintainer
  action. Keep both showcase apps on the last public version until approval.

### React workspace

Paths in the following sections are relative to `packages/react/` unless
otherwise noted.

```
packages/react/src/
├── index.ts                  # root barrel ("use client") → re-exports components, elements, layers
├── styles.css                # Tailwind entry, shared styles import and React source paths
├── components/<folder>/      # one folder per component; sub-parts co-located
│   ├── _useDismissable.ts    # internal: overlays with exit animation
│   ├── _useOutsideClose.ts   # internal: close on outside click
│   ├── _usePopoverPosition.ts # internal: portaled popover placement (flip/shift)
│   ├── _roving.ts            # internal: shared list and chip group keyboard focus
│   ├── _useScrollLock.ts     # internal: counted body scroll locks for overlapping surfaces
│   └── _useFocusTrap.ts      # internal: modal focus-in/restore + Tab trap
├── elements/common/          # primitives (Amount, Checkbox, Switch, Img…)
│   └── _media.tsx            # internal: media-injection contract + native <img>
├── layers/                   # Container, Section
└── utils/                    # internal only (not exported): cn, getSrc, theme, _useControlled, _ripple
```

Single root export (one tsup entry): `.` (all components, elements and
layers), plus the precompiled `./styles.css`, the raw `./theme.css`
Tailwind v4 partial, and `./llms.txt` (the LLM index, also pointed to by the
`llmsTxt` field in `package.json`). The JS API is components + elements + layers only
(`utils/` stays internal); theming is CSS token overrides + the
`ToggleTheme`/`ToggleThemeMenu` components, and `theme.css` lets a consumer
extend the design with M3 utilities in their own Tailwind v4 (token values
still come from `styles.css`).

### Conventions

- **`_*` files** are internal — never exported from public barrels.
- **Child-only sub-components** live in the parent folder and are exposed as
  static properties (`Card.Header`, `Dialog.Footer`, `Menu.Item`, `*.Item`…).
  Give the underlying function a distinct name such as `TableTextContainer`
  for `Table.TextContainer`. Identical names can cause a self-reference in
  the bundled declarations. Exercise the public API in `test-dts/` after
  the build with `skipLibCheck` disabled.
- **React 19**: `ref` as a prop (no `forwardRef`); native props via
  `ComponentProps<"...">`.
- **Internal imports** by direct file path; **stories** import only public
  barrels.
- **Full Tailwind class literals** (never partial concatenation): the
  precompiled CSS is generated by scanning literals. Keep the explicit
  `@source inline` utilities formerly provided by root docs. Validate them
  against the built CSS with `npm run test:package`.
- **One utility per CSS property** (no shorthand + longhand on the same
  element): never pair `px-*` with `pl-*`/`pr-*` (or `py-*` with `pt-*`/`pb-*`,
  `p-*` with a side, etc.). A consumer's own Tailwind shares our `@layer
  utilities`; if it re-emits the shorthand (e.g. `.px-4`) after our stylesheet
  it overrides our longhand and the inset is lost (this is what put the text
  field's placeholder/value over the leading icon). Pick the value per side
  instead: `leftElement ? "pl-13" : "pl-4"`. Two same-side longhands
  (`pl-4` + `pl-12`) are fine — `cn`/tailwind-merge collapses them to one.
- **Color contrast**: preserve Material component color roles. When updating
  the default palettes, review the contrast adjustments in FOUNDATIONS.md,
  run `npm run test:core` and verify the rendered states in both themes.
  Use the shared `FieldHover` for text controls, Select and Combobox.
- **Overlay z-index via tokens**: every overlay layer goes through the
  `--md-sys-z-*` scale as a full literal (`z-[var(--md-sys-z-menu)]`), never a
  hard-coded `z-40`/`z-index`. The scale (base→raised→sticky→dropdown→menu→
  tooltip→modal→snackbar) is defined in `packages/core/src/styles.css` `:root` and documented in
  FOUNDATIONS.md → Stacking & z-index. Intra-component stacking (sliders,
  avatars, the icon-over-fill) stays a local literal — only overlays tokenize.
- **Search layering**: leave the resting input in normal flow. Reveal obscured fields
  on focus and elevate the docked field only with its open results. Paint the
  fixed scrim before the field in the same stacking context. Use CSS anchor
  positioning for vertical scroll tracking where available. Keep
  `_usePopoverPosition` for flipping, sizing and fallback coordinates.
  Host fixed navigation belongs on the sticky layer. In full-screen search,
  keep the dialog fixed to all four edges. Fit only its content to the visual
  viewport while editing and scroll only results. Keep the input mounted.
  Back and selection return focus to the non-editable bar via the trap's
  optional return target. Escape restores the input.
- **Shared fields**: filled and outlined text controls, Select and Combobox
  use `_fieldShared.fieldSurface` for the Expressive container and in-field
  label. Keep variant wrappers thin. Internal controls stay off the barrel.
- **Active options**: Select and Combobox track highlights by value. Use
  `@material-expressive/core/options` to navigate and reconcile
  against enabled options before rendering a mounted target's ID or committing.
- **Selection**: lists and chip groups share roving focus. ScrollField and
  TimePicker share the wheel and direct-entry primitives in `scroll-field/_Field`.
  Use `core/scroll-field` for row movement and typed matching. Keep scroll
  events, timers, text selection and DOM updates in the adapter.
  TimePicker maps pointer coordinates into the shared `core/time` dial and
  keeps the public value in 24-hour time across display modes.
- **Icons** are always `ReactNode` props; zero icon libraries. Item icons sit
  in a fixed 24×24 box.
- **Images/links**: no Image/Link components. Media is injectable with
  priority `render > image > children > <img>` (`_media.tsx`); navigation uses
  native `<a>` + `active`/`currentPath`/`onClick`.
- **State** is ephemeral UI only. Controllable inputs use `useControlled`;
  Checkbox/Radio use the native input as the source of truth.
- **i18n via `labels`**: every component with visible text or an accessible
  name takes a `labels?: XLabels` object (optional strings) merged over an
  English-default `const X_LABELS`. The library ships English only; date/number
  formatting goes through a separate `locale` prop (`Intl`), never `labels`.
  Export the `XLabels` type from the barrel and document it.
- **Accessibility is owned by the component** (see below).
- **Expressive-only**: variants the spec marks "no longer recommended" are not
  shipped (see the [React guide](packages/react/README.md#expressive-only)
  and [foundations](FOUNDATIONS.md#expressive-only)).

## Accessibility

Interactive components own their semantics — don't push this onto consumers:

- **Focus**: modals (Dialog, modal sheets, expanded modal rail, full-screen search) move focus in on open, trap Tab/Shift+Tab
  and restore focus on close via the shared `_useFocusTrap`. Only the top layer
  handles Escape. Standard sheets leave page focus and scrolling alone. Menus use roving
  focus.
- **ARIA**: correct roles and `aria-expanded`/`controls`/`selected`/`checked`/
  `modal`/`current` plus live regions where state changes must be announced.
  Popup ARIA goes on the real focusable trigger, not a wrapper.
- **Docked date input**: keep native constraint validation in sync with the
  typed draft, including before blur. Test `form.checkValidity()` and actual
  submission in addition to `aria-invalid`. Invalid text must not emit a date.
- **Names**: every interactive element the library renders has an accessible
  name (its content, a `labels` value, or a forwarded `aria-label`).
- **Keyboard**: composite widgets (tabs, sliders, dial) are arrow-key
  operable; Escape dismisses overlays and tooltips.
- **Tables**: only a wrapper with overflowing content gets a named, visible
  keyboard focus stop. Observe both the wrapper and the native table for
  size changes. Preserve the table ref, its name and native key handling.
- **Motion**: decorative infinite animations are gated under
  `prefers-reduced-motion`; essential motion (loading) is exempt.

Cover a11y-relevant behavior with tests (`*.test.tsx`, Vitest + Testing
Library + jest-axe). Add a representative example for each public React
export in `packages/react/src/__tests__/publicExamples.tsx`. The typed
registry is checked by `npm run typecheck`. The regular `npm test` job
mounts each example in isolation, including portals, and checks open menus,
listboxes and search results. Run just those checks with
`npm test -w react-material-expressive -- publicAccessibility`.

Use the compiled package and its default themes for browser checks. Test
reflow, contrast, hit targets and focus in a browser because jsdom cannot
measure them. Verify representative flows with assistive technology and
on touch devices. Automated checks alone cannot establish WCAG conformance.

## Documentation alongside changes

- Keep the root README focused on Material Expressive. Link each supported
  workspace to its own tracked README. Give each framework its own installation
  instructions, examples and catalog. List only available packages.
- Update this guide when conventions or architecture change. Update the
  [core guide](packages/core/README.md) when shared modules change.
- Document React API and behavior in `docs/components/*.md`. Keep
  `packages/react/README.md` and `llms.txt` in sync when adding, renaming
  or removing component guides. Keep component links in the index relative
  to the repository root so they also work in the npm archive.
- In `packages/vue/README.md` and `packages/vue/llms.txt`, use canonical
  GitHub links to `docs/vue/components/`. The copies in `packages/vue/docs`
  exist only after the build. The package check verifies both indexes,
  the installation instructions and the offline copies.
- See [the security policy](SECURITY.md) for supported versions of each package.

## Commands

Use Node.js 26 LTS for development and releases. The release workflow reads
`.nvmrc`. Run `nvm install` from the library root if using nvm, then `npm ci`.
CI installs with `npm ci --engine-strict` on Node.js 20, 22, 24 and 26.
Keep the development version in that
matrix and preserve the package's `engines.node` minimum of `>=20` unless a
breaking change is planned.

| Command                                 | What it does                                                      |
| --------------------------------------- | ----------------------------------------------------------------- |
| `npm run audit:material` | Compare the official component sitemap, tabs and token data with the reviewed snapshot. See `material/README.md`. |
| `npm run build`                         | Build React and Vue, including CSS, declarations, themes and docs |
| `npm run build:css`                     | compile `packages/react/src/styles.css` → `packages/react/dist/styles.css`           |
| `npm run build:lib`                     | tsup: ESM (.js) + CJS (.cjs) + dts for the root entry             |
| `npm run copy:themes`                   | copy raw `theme.css`, stamp `"use client"` on the entry           |
| `npm test` | Release guards, API tests, shared core and both adapter suites |
| `npm run test:core` | Test shared logic and styles without React or a browser |
| `npm run generate:indicator -w @material-expressive/core` | Regenerate the shared loading indicator paths |
| `npm run test:watch` | Run the React tests in watch mode |
| `npm run test:release` | Check React and Vue release rules without publishing |
| `npm run test:package` | Check package files, CSS, client directives and both declaration formats after a build |
| `npm run parity:api -- --strict` | Verify the complete API mapping in ESM and CommonJS |
| `npm run test:types -w vue-material-expressive` | Check the built Vue declarations and consumer examples |
| `npm run test:types -w react-material-expressive` | Check the built ESM and CommonJS declarations and consumer examples with strict TypeScript |
| `npm run pack:dry` | Preview the React package via its prepack build |
| `npm run typecheck` / `lint` / `format` | `tsc --noEmit` / ESLint (`--max-warnings=0`) / Prettier           |

## Build & publish

- The root pins esbuild for development and overrides the copy requested
  by tsup 8.5.1. Its original esbuild range stops before the security fix.
  Keep the direct pin and the override together until tsup supports a patched
  version on every Node version in CI. Verify changes with a clean `npm ci`,
  `npm ls esbuild`, `npm audit` and the full package checks on the CI matrix.

- The React build compiles shared CSS with the Tailwind CLI. tsup bundles
  the core into ESM and CJS. Its declaration build maps the same subpaths
  to the shared sources to inline types. Keep both formats self-contained
  and run `npm run test:package` after every build. `scripts/copy-themes.mjs`
  copies the shared raw `theme.css` and stamps `"use client"` at byte 0 of
  both JavaScript entries.
- npm ships the tracked `packages/react/README.md`. Never clean, generate,
  ignore or overwrite it. Exclude its examples from the Tailwind scan.
  The build copies only the root `LICENSE`, `CHANGELOG.md`, `llms.txt` and
  `docs/components/*.md` into the React workspace. Those copies are ignored
  and cleaned on each build. Edit the originals at the repository root.
  Keep `scripts/audit-material.mjs` next to the canonical `material/` and
  `docs/` trees.
- For a React release, always select the React workspace when packing. For a local archive use
  `npm pack --workspace=react-material-expressive --pack-destination <directory>`.
  The workspace's `prepack` rebuilds the distribution and documentation.
  Its `prepublishOnly` checks lint, types and tests.
- **CHANGELOG** (Keep a Changelog + SemVer): each release moves `[Unreleased]`
  to a versioned, dated section with a comparison link; every breaking change
  carries a **Migration** note.

### Cutting a Vue release

1. Use `vue-material-expressive`, the Vue changelog and the Vue workspace
   version. Check the version bump with `npm run test:release`. Never change
   React's package, release tag format or trusted publisher for a Vue release.
2. The npm trusted publisher for Vue must point to
   `gersilva96/material-expressive` and `vue-release.yml` on GitHub Actions.
   Authorize only `npm stage publish`. Do not add an npm token to GitHub.
   To check OIDC without a package submission, run the Stage Vue workflow
   manually on main. When the workflow itself changes without a version
   bump, the same authentication check runs on main. A 201 response confirms
   the exchange. The job discards the returned credential. Check the existing
   stage list before retrying any failed submission.
3. Download and check the staged archive. The maintainer approves it manually.
   Verify public npm integrity before updating both showcase locks together.
4. After approval, replace the batch in [the Vue release list](.github/vue-releases.json)
   with the published version and its full main commit SHA in a new PR. Use
   one entry per release in the batch. Run `node scripts/verify-vue-releases.mjs`
   in a full clone with an up-to-date origin/main. This rebuilds the listed
   commits and checks their public npm tarball integrity.
5. [Vue GitHub releases](.github/workflows/vue-github-release.yml) verifies
   the batch on PRs. Merging a change to the list creates annotated
   `vue-vX.Y.Z` tags and GitHub releases from the matching Vue changelog
   entries. The write job only runs on main after verification. Existing tags
   must match, and Vue releases leave the repository's Latest marker unchanged.
   This workflow does not stage, publish or approve packages in npm.

### Cutting a React release

Branching is **GitHub Flow**: `main` is always publishable and is the only
long-lived branch. Each change lands on a short branch off `main`
(`feature/…`, `fix/…`, `hotfix/…`, `enhancement/…`) via PR with CI green; there
is **no `develop` and no release/collector branch**. `main` is public — **never force-push it** (the pre-1.0.0
amend-and-force-push flow is retired). Tags record releases after npm approval.

Pick the version by **strict SemVer**: bug fixes only → PATCH (`1.0.1`);
backward-compatible additions (new component/prop/export) → MINOR (`1.1.0`);
any breaking change → MAJOR (`2.0.0`). One additive change makes the whole
release a MINOR.

Prepare each React release on a short branch after the feature PRs are green.

1. Move the pending notes to a dated `## [X.Y.Z] - YYYY-MM-DD` section
   and update the comparison links. Run
   `npm version X.Y.Z --workspace=react-material-expressive --no-git-tag-version`.
   Review the workspace manifest and the root lockfile. Do not tag the PR.
2. Run the checks in CI and `npm run test:package` after building.
   When a React version increase reaches `main`, the `stage` job in
   `.github/workflows/release.yml` validates its release notes, builds,
   tests and packs only React. It submits the checked archive with
   `npm stage publish` and provenance. An unchanged version skips staging.
   Keep the registered repository URL and workflow filename for OIDC.
3. Confirm the run and inspect the pending entry with
   `npm stage list react-material-expressive` and `npm stage view <stage-id>`.
   Use `npm stage download <stage-id>` in a temporary directory. Verify the
   downloaded SHA-512 against the workflow log. Test this exact archive in
   an external consumer and in isolated copies of both showcase apps.
   Never check credentials or the staged tarball into a repository.
   Check for an existing candidate before retrying a failed run.
4. Stop for a separate release decision. Approval in npm with 2FA makes
   the staged version publicly available. Never automate approval or use
   direct publication as a fallback. If validation fails, keep the
   candidate pending for review.
5. Only after confirming the public npm version and integrity, create an
   annotated `vX.Y.Z` tag at the exact staged commit on `main`. Push only
   that tag. The `github-release` job checks main ancestry, the tag and
   notes, and the public tarball integrity before creating a GitHub Release.
   It cannot publish to npm. If the API changed, update the React demo and
   Storybook together in a separate change.

The npm trusted publisher for `react-material-expressive` must allow only
staging from `gersilva96/material-expressive` and `release.yml`. Keep direct
publication and dist-tag management disabled.
Use the Node version in `.nvmrc` and npm
11.15.0 or newer for [staged publishing](https://docs.npmjs.com/staged-publishing/).
Keep npm credentials out of GitHub. Other adapters need distinct release flows.

## Storybook & docs site

The React demo and Storybook share a separate showcase repository. Keep
their manifests and lockfiles on the same published version. See the
[consumer preview instructions](material/README.md#consumer-preview-before-publication)
to test a local tarball in both apps. Keep showcase sources out of this
repository and the published package.

## Adapter parity

Keep the [regression map](tests/parity/README.md) current as React tests
and their Vue or shared-core equivalents evolve. Distinguish keyboard and
DOM assertions from measurements that require a rendering engine.

After building, run `npm run test:parity` and `npm run parity:api` to compare both
module formats with the reviewed surface in `tests/parity/react-api.json`.
Review native equivalents in `tests/parity/vue-map.json`. Use `npm run parity:api -- --strict`
to require every family before staging. Never refresh the reference to conceal drift.
