# Material 3 Expressive audit

Use [the component matrix](components.md) with the [official component index](https://m3.material.io/components) and the local API pages. This is a contributor reference. The matrix links to the React API pages. See the [Vue guides](../docs/vue/components/) for Vue syntax and examples. Both packages include their own guides.

## Scope and design

The source snapshot is the site's published build `2026-12-17_12-20-16`. Compare the overview, specs, guidelines and accessibility tabs for every family. Use the Expressive column when there is one, and retain the base component when it has no replacement. Separate Android-only capabilities and implementation choices from missing web variants. App-specific helpers such as Gallery remain separate from the Material catalog. No copying the site's prose or assets.

The reported case has a search inside clipped scrolling content intersecting a fixed NavigationBar. Keep the bar in normal stacking order. An open docked view elevates the input and its results together. Test the closed, open and dismissed states with a sticky navigation sibling. Raising all navigation above popovers would also change unrelated menus and pickers. Full-screen search is intentionally modal and needs focus containment and restoration.

Add missing layouts through existing components and slots. Add independent Carousel and ScrollField primitives, reuse ScrollField in time selection, and distinguish inline sheets from modals. Keep keyboard access, localizable labels and existing theme tokens. Replace superseded visuals and document migration for consumers. Retiring public props requires a major release. See the [v2.0.0 migration notes](../CHANGELOG.md#200---2026-12-22). Publishing and dashboard upgrades are separate release steps.

## Verification and refresh

Check the [sitemap](https://m3.material.io/sitemap.xml) for new component paths, then compare variant tables and the update notes in Overview. Recheck the linked token sets, states and keyboard guidance before editing a row. Record gaps explicitly. Update the API pages, Storybook and Next.js gallery in the same change. Run library tests, typecheck, lint and build. Exercise both external projects against that build before release. Their committed npm dependency must resolve from the registry.

## Implementation checklist

- [x] Check the component matrix against every overview and configuration table. Close missing web variants including the 24-hour dial. Track non-variant gaps separately.
- [x] Reproduce the Search stacking bug in tests. Limit dropdown elevation to the active search view, keep the input shrinkable and make dismissal and result navigation keyboard accessible. Use the existing portal placement helper for clipped cards, flipping upward when space runs out. Add full-screen search and search app bars.
- [x] Add ScrollField, the three time picker variants and the six carousel layouts with keyboard tests. Update their API pages and examples.
- [x] Check centered and vertical sliders, discrete stops, FAB colors, rail visibility, chips, lists, standard sheets and full-screen dialogs. Test semantics and focus. Sync the migration notes.
- [x] Build and check the package and both consumers. Keep the dependency installable from npm and provide a reproducible local preview of unreleased APIs.

## Automated comparison

Run `npm run audit:material` from the library. It checks the sitemap against
the local matrix, verifies API links and compares fingerprints in
[sources.json](sources.json). Keys under a family are the four official tabs
and the public token table identifiers referenced by Specs. The public site
loads content at runtime, so the check discovers the published build and
page IDs from its bootstrap script. A changed loader, failed download or
missing tab is an error. Review diffs against the source links before running
`npm run audit:material -- --refresh` and reviewing the resulting JSON.

Fingerprints cover visible text, captions, alt text and token values.
Changes to videos, artwork alone or interaction timing require visual review.
The check measures upstream changes. It cannot verify the rendered library.
The matrix covers the component reference. Foundations, styles, development
guides and news are context, outside the automated check. See
[applying Expressive](https://m3.material.io/foundations/usability/applying-m3-expressive),
[state guidance](https://m3.material.io/foundations/interaction/states/overview)
[compact breakpoints](https://m3.material.io/foundations/layout/breakpoints/compact)
and [local foundations](../FOUNDATIONS.md).

## Consumer preview before publication

Maintainers with access to the showcase can test an unreleased React build
in both apps. Use disposable checkouts of the library and the showcase.
Run the following from the library root, setting `SHOWCASE_DIR` to the
absolute path of the showcase checkout.

```sh
set -eu
: "${SHOWCASE_DIR:?Set SHOWCASE_DIR to the showcase checkout}"
npm ci
npm run build
preview=$(mktemp -d)
npm ci --prefix "$SHOWCASE_DIR"
archive=$(npm pack --workspace=react-material-expressive --ignore-scripts --silent --pack-destination "$preview")
for app in react-demo react-storybook
do
  dir="$SHOWCASE_DIR/apps/$app"
  npm ci --prefix "$dir"
  npm install --prefix "$dir" --no-save --ignore-scripts "$preview/$archive"
done
for app in vue-demo vue-storybook
do
  npm ci --prefix "$SHOWCASE_DIR/apps/$app"
done
npm --prefix "$SHOWCASE_DIR" test
npm --prefix "$SHOWCASE_DIR" run test:vue
npm --prefix "$SHOWCASE_DIR" run build
```

For a Vue candidate, start with the locked installs in all four apps.
From the showcase root, run `npm run preview:vue -- "$SOURCE" "$INTEGRITY"`.
Use the stage ID or the absolute path of the Vue archive and its verified
SHA-512 integrity. Run `npm test`, `npm run test:vue` and `npm run build`.

Run `npm ci` in each app to restore its locked registry package. Keep local
tarballs out of both manifests and lockfiles. Once a release is published,
update both apps to the verified registry version together.

## Verification record, 2026-12-22

| Check | Result |
| --- | --- |
| Official reference | 37 families × 4 tabs = 148. The comparison passed on a second fetch. Two families redirect to replacements. |
| Library | 217 tests passed across 30 suites. TypeScript, ESLint and a clean build passed. All 56 component API pages appear in the package index. |
| Storybook | TypeScript and the static build passed. The generated index contained 264 stories, including `Components/Search/Sticky Navigation`. |
| Next.js | Production build passed in a clean copy. The rendered home page contained the carousel, timer, time picker and search controls. |
| Integration | Both installed previews matched the local ESM, CommonJS, declarations, CSS and theme files byte for byte. The registry release alone does not include the new API. |

### Visual checks still open

Browser launches failed in the development sandbox. Unit tests cover DOM
behavior and simulated geometry. The Storybook play function compiled but
has not run in a browser. The following checks remain open before release.

1. Open **Components / Search / Sticky Navigation** in the standalone canvas.
   At the intersection the navigation item must receive the pointer. Scroll
   until the field clears the bar, then focus it. Scroll in both directions.
   The scrim should stay fixed and the panel should track the field. Press Escape.
2. At compact and medium widths, verify the default layout change and focus
   restoration. Repeat in a dialog and sheet after their entrance animations.
   A transformed ancestor can constrain a fixed full-screen view.
3. Check both themes, contrast, reduced motion, touch scrolling and keyboard
   focus in the carousel, scroll fields and full-screen date range calendar.
   Review the implementation notes on the linked API pages before release.
