# Changelog

All notable changes to `react-material-expressive` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project follows [Semantic Versioning](https://semver.org/).

Each breaking entry includes a **Migration** note so consumers know exactly
what to adjust when upgrading.

## [Unreleased]

## [2.1.2] - 2026-12-29

### Fixed

- Match carousel drag distance to tile spacing and keep content centered as tiles resize.
- Keep the active option tied to its value when Select and Combobox results change.
- Start upward keyboard navigation at the last enabled combobox result after typing.
- Preserve decimal step precision when the range slider handles meet.

### Changed

- Share enabled option navigation between Select and Combobox in the core.
- Share single and range slider geometry, step limits and stops in the core.
- Share scroll field selection, looping and input matching in the core.
- Share time conversion and clock dial calculations in the core.
- Share calendar navigation, popover placement and progress geometry in the core.
- Share carousel mask offsets and aspect ratio limits in the core.

## [2.1.1] - 2026-12-29

### Added

- Check the accessibility of every top-level React export in isolation and
  exercise open menus, listboxes and search results in the test suite.

### Changed

- Update repository links to [Material Expressive](https://github.com/gersilva96/material-expressive).
  The npm package name and imports remain `react-material-expressive`.
- Separate the Material Expressive overview, React package guide and
  shared core documentation. The React package now owns its npm README.

### Fixed

- Show slider values during native touch drags, including both range handles.
- Allow taps on the range track to adjust the nearer handle without dragging.
- Include the tab divider in the row height to prevent vertical scrolling.
- Keep carousel media at a fixed size and synchronize its crop with native scrolling.
- Improve default text contrast for badges, links, scroll wheels and error
  labels. Use the Material error hover layer on all shared text controls.
- Keep the inline time picker's mode switch inside a 320px viewport.
- Keep full-screen search edge to edge while its contents fit above the
  keyboard. End editing on Back or selection.

## [2.1.0] - 2026-12-28

### Added

- Export `TableLabels` and accept `labels.scrollArea` to localize the
  accessible name of an overflowing table's scroll area.

### Security

- Update the lint, test and build tools to resolve npm advisories in the
  development dependency tree. Runtime dependencies are unchanged.

### Fixed

- Let keyboard users focus and scroll overflowing tables. The wrapper leaves
  the tab order when the table fits.
- Fix the circular `Table.TextContainer` declaration in the ESM and CommonJS
  types so consumers can type-check the package with `skipLibCheck` disabled.

### Changed

- Share Material styles and framework-independent calculations through an
  internal workspace. The React package includes the implementation and types.
  Existing imports and installation instructions still apply.
- Move the React package to `packages/react` in an npm workspace. The npm
  name, imports, runtime dependencies and styles stay the same.
- Use Node.js 26 LTS for development and releases. CI now tests Node.js 24
  and 26 alongside 20 and 22. The package still supports Node.js `>=20`.

## [2.0.1] - 2026-12-26

### Fixed

- `DatePicker.Docked` now blocks native form submission while typed text is
  invalid, preventing a previously selected date from being saved by mistake
  ([#18](https://github.com/gersilva96/material-expressive/issues/18)).

## [2.0.0] - 2026-12-22

### Breaking changes

- **Search.** Remove `divided`. Both layouts now use the contained style.
  **Migration** — remove the prop. Set `layout="docked"` to keep docked
  results below 600px. Move descendant CSS for suggestions to
  `resultClassName`. The docked panel renders in a portal. Activating an item
  closes it unless the handler calls `preventDefault()`.
- **Chips.** Only filter (default) and input remain. **Migration** — replace
  assist, suggestion and implicit action chips with square XS buttons using
  the outlined or elevated variant. Set `variant="input"` for people chips.
- **Lists.** **Migration** — change `plain` to `standard` and `expressive` to
  `segmented` (default). Use the actions slot for secondary controls.
- **Fields and pickers.** **Migration** — remove styles targeting the outlined
  legend or filled underline. Labels sit inside both surfaces. Open docked
  date calendars from the calendar button. The field now accepts typed dates.
  Time pickers use the supporting label as an accessible name.
- **Keyboard and accessibility.** **Migration** — use public item IDs instead
  of targeting generated tab IDs. Selected menu choices expose radio or
  checkbox roles. Name the trigger and use a single focusable tooltip child.

### Added

- Six carousel layouts, scroll fields, scroll and inline time pickers,
  24-hour and horizontal dials, keyboard calendar navigation, typed date
  ranges and a full-screen range calendar.
- Full-screen search and dialogs, search app bars, centered flexible titles,
  standard sheets, hidden collapsed rails, vertical dividers, scrollable tabs,
  stacked snackbar actions and persistent rich tooltips.
- Centered and vertical sliders, stops, solid FABs, mixed checkboxes, field
  affixes, chip and list selection, expandable rows and menu supporting text.

### Fixed

- Resting search fields no longer cover sticky navigation. Docked suggestions
  escape clipped cards and use the available space above or below the field.
  Focus reveals an obscured bar. Docked sizing includes the bar and gap.
  The dimmed backdrop stays behind the field during nested scrolling.
- Scroll fields and time pickers keep native momentum across loop boundaries
  and scale neighboring rows continuously.
- Linear wavy progress keeps round stroke ends as segments move and resize.
- Modal focus restoration and body scroll locking account for overlapping
  surfaces. Tab IDs are scoped to their list and disabled tabs are skipped.


## [1.1.2] - 2026-06-21

### Fixed

- **Trailing icon color in the error state** — text fields (`InputFilled` /
  `InputOutlined` / `TextFieldFilled` / `TextFieldOutlined`) and the docked date
  picker now recolor their **trailing** icon (`rightElement` / the calendar
  button) to `error` when the field is in error, matching the outline, label and
  supporting text. The **leading** icon stays `on-surface-variant` per the M3
  spec. `Select` / `Combobox` carets already did this.

## [1.1.1] - 2026-06-21

### Fixed

- **`ComboboxFilled` / `ComboboxOutlined` placeholder** — when a `label` is set,
  the `placeholder` no longer shows underneath the resting label; it now stays
  hidden until the field floats (focus or value), matching the text field
  behavior. Without a `label` the placeholder shows at rest as before.
- **Form field shape** — `ComboboxFilled` / `ComboboxOutlined` and
  `SelectFilled` / `SelectOutlined` used `small` (8dp) corners while the text
  fields use `extra-small` (4dp). They now all share the text field's
  `extra-small` shape, so fields sitting together in a form line up.

## [1.1.0] - 2026-06-20

### Added

- **`ComboboxOutlined` / `ComboboxFilled`** — an ARIA combobox (text field +
  portaled `role="listbox"`) with consumer-controlled async options: type to
  fire `onInputChange`, feed back already-filtered `options`, with `loading`,
  `clearable`, error states and full keyboard. Closes the gap that forced
  integrators to use `Search` as a combobox substitute.
- **Documented `--md-sys-z-*` stacking tokens** — every overlay (menus,
  tooltips, dialogs/sheets, snackbar) now layers through one ascending,
  consumer-overridable z-index scale instead of scattered hard-coded values.
  See FOUNDATIONS.md → Stacking & z-index.
- **`DatePickerDocked` error state** — accepts `error` / `errorText` /
  `supportingText`, forwarded to its underlying outlined field (MD3 error role
  with `aria-invalid` / `role="alert"` / `aria-describedby`).
- **`SearchInput` clear button** — opt-in `clearable` renders a trailing clear
  (×) button while the input has a value; it clears (controlled or
  uncontrolled), refocuses the input, fires `onClear`, hides the inconsistent
  native search clear, and yields to an explicit `rightElement`. Adds
  `labels.clear`.
- **Polymorphic `TextElement`** — new `as` / `titleAs` / `labelAs` / `bodyAs`
  props set each rendered element (defaults preserved: div/p/h2/p) so the
  heading level follows content hierarchy (M3 a11y). With a single slot the
  text element now renders directly, without the wrapper `<div>`.
- **`llms.txt` discoverability** — exposed as the
  `react-material-expressive/llms.txt` export subpath and pointed to by an
  `llmsTxt` field in `package.json`, plus a prominent pointer at the top of the
  README.

### Changed

- **`llms.txt` review** — every entry now carries a one-line description, the
  new components/props are reflected, a FOUNDATIONS pointer was added, and the
  stale pre-1.0 versioning note was corrected. Links stay relative (the package
  bundles `docs/`).

### Fixed

- **Top-level menus no longer clip inside `overflow` ancestors** — `Dropdown`,
  `OverflowMenu` and `SplitButton` now render their menu in a portal on
  `document.body` with fixed positioning (like `Menu.Sub` already did),
  auto-flipping above the trigger when there's no room below and tracking it
  on scroll/resize. Positioning is unified in a shared internal helper.
- **NavigationRail no longer shows a needless scrollbar** — the destinations
  area is the sole flexible region and scrolls only on real overflow; the
  header and bottom slot keep their natural size.
- **README links resolve on npm** — the relative links (component docs,
  `LICENSE`, `llms.txt`, `CHANGELOG`, `AGENTS.md`, `CONTRIBUTING.md`) are now
  absolute GitHub URLs, so they work on the npmjs.com package page (where
  relative links 404) as well as on GitHub.

## [1.0.0] - 2026-06-17

Initial public release — the first complete implementation of **Material 3
Expressive** for the web (the official Material Web library only ships the
baseline).

### Added

- **Components, elements and layers** covering the M3
  Expressive surface: buttons (incl. FAB, split, button groups), cards,
  dialogs, sheets, navigation (bar/rail/tabs/top app bar/toolbars), menus,
  selection and input (text fields, select, chips, sliders, checkbox, radio,
  switch, date and time pickers), communication (snackbar, tooltip, badges,
  progress, loading indicator) and more.
- **Precompiled CSS** — import one stylesheet; no Tailwind setup required.
- **Runtime theming** through the official `--md-sys-*` tokens, with built-in
  light/dark and any scoped or custom Material Theme Builder export.
- **Framework-agnostic** — native `<img>`/`<a>` with media/link injection, no
  `next/*`; RSC/SSR friendly with `"use client"` embedded in every entry.
- **i18n** via a per-component `labels` prop (English defaults).
- **Accessibility** hardened across the interactive components: focus
  management and trapping, ARIA names/roles/states, and full keyboard support.
- React 19+, **ESM + CJS** builds and **TypeScript** types, plus
  machine-readable per-component docs and an LLM index.

[Unreleased]: https://github.com/gersilva96/material-expressive/compare/v2.1.2...HEAD
[2.1.2]: https://github.com/gersilva96/material-expressive/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/gersilva96/material-expressive/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/gersilva96/material-expressive/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/gersilva96/material-expressive/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/gersilva96/material-expressive/compare/v1.1.2...v2.0.0
[1.1.2]: https://github.com/gersilva96/material-expressive/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gersilva96/material-expressive/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gersilva96/material-expressive/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/gersilva96/material-expressive/releases/tag/v1.0.0
