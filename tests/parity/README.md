# React and Vue regression map

This map pairs the behavior of each React suite with Vue or shared core checks.
It describes representative coverage, not a one-to-one port of every assertion.
Run `npm test`, `npm run build`, `npm run test:package` and
`npm run parity:api -- --strict` from the project root.

Vue references below point to [parity](../../packages/vue/src/__tests__/parity.test.ts),
[interactions](../../packages/vue/src/__tests__/interactions.test.ts),
[hydration](../../packages/vue/src/__tests__/hydration.test.ts),
[repeatedContent](../../packages/vue/src/__tests__/repeatedContent.test.ts),
[publicAccessibility](../../packages/vue/src/__tests__/publicAccessibility.test.ts)
and [publicExamples](../../packages/vue/src/__tests__/publicExamples.tsx).
Other Vue tests live alongside the [components](../../packages/vue/src/components).
Shared checks live in [core/test](../../packages/core/test).
Browser, gallery and Storybook references refer to the separate showcase.

| React suite | Behavior to preserve | Where to verify |
| --- | --- | --- |
| [publicAccessibility](../../packages/react/src/__tests__/publicAccessibility.test.tsx) | All root examples render in independent SSR requests and run through axe on the document body. | publicAccessibility + publicExamples · check exposed controls again with screen readers. |
| [OptionHighlight](../../packages/react/src/components/OptionHighlight.test.tsx) | The active value survives reorder. Removal, disabling and loading block stale Enter while closed fields allow normal form submission. | parity + interactions + core/options · loading applies to the combobox. |
| [_usePopoverPosition](../../packages/react/src/components/_usePopoverPosition.test.tsx) | Measure placement from the trigger, flip near an edge, match width, recalculate on scroll and remove listeners on unmount. | parity + core/popover |
| [Button](../../packages/react/src/components/button/Button.test.tsx) | Default button type, pressed state, icon slots, disabled clicks, and ripple listener lifetime. | button/Button.test.ts |
| [FAB](../../packages/react/src/components/button/FAB.test.tsx) | All three colors with and without solid fill, for FAB and ExtendedFAB. | parity |
| [SplitButton](../../packages/react/src/components/button/SplitButton.test.tsx) | Trigger semantics, portaled menu and restored content on repeated openings. | menu/Reopen.test.ts + browser hit tests |
| [Carousel](../../packages/react/src/components/carousel/Carousel.test.tsx) | Slide labels and position, width, masks, scrolling, expansion, RTL and reduced motion. | interactions + core/carousel + paired stories · check inertia on hardware. |
| [Chips](../../packages/react/src/components/chips/Chips.a11y.test.tsx) | Slotted chips preserve their controls and one roving tab stop. | interactions + publicAccessibility · check removals with assistive technology. |
| [Combobox](../../packages/react/src/components/combobox/Combobox.a11y.test.tsx) | Typing and selection are separate. Both arrow directions, Enter, Escape, clear rejection and dynamic options are exercised. | interactions + parity + core/options |
| [Table](../../packages/react/src/components/data-table/Table.a11y.test.tsx) | A localized scroll stop appears only when the wrapper overflows. | parity + publicAccessibility · fallback resize without ResizeObserver is covered directly. |
| [DatePicker](../../packages/react/src/components/date-picker/DatePicker.a11y.test.tsx) | Date order, calendar and range selection rules, cross-locale SSR, draft validation, blur and tabbing out. | hydration + interactions + core/calendar · real mobile keyboards remain manual. |
| [Dialog](../../packages/react/src/components/dialogs/Dialog.a11y.test.tsx) | Nested ownership, both Tab directions, Escape, focus return, disabled and inert controls, and body scroll locking. | parity + interactions + repeatedContent |
| [Dropdown](../../packages/react/src/components/dropdown/Dropdown.a11y.test.tsx) | Portaled options, icons and repeated dismissal and reopening. | menu/Reopen.test.ts + browser hit tests |
| [List](../../packages/react/src/components/lists/List.test.tsx) | Primary action and secondary actions stay separate with roving focus. The toggle points to the expanded details. | parity |
| [Menu](../../packages/react/src/components/menu/Menu.test.tsx) | Disabled commands allow focus without activation. Grouped entries and nested icons survive reopen. | parity + repeatedContent · extended typeahead is a separate interaction. |
| [NavBar](../../packages/react/src/components/navigation-bar/NavBar.a11y.test.tsx) | Icon-only items have names and currentPath marks one active link. | parity + publicAccessibility |
| [OverflowMenu](../../packages/react/src/components/overflow-menu/OverflowMenu.a11y.test.tsx) | Menu content and nested icons are present after dismissal. | menu/Reopen.test.ts + repeatedContent |
| [Progress](../../packages/react/src/components/progress-bar/Progress.test.tsx) | Round line caps and stroke thickness for both wave modes, including shared progress geometry. | progress-bar/Progress.test.ts + core/progress · animation pacing still needs visual review. |
| [ScrollField](../../packages/react/src/components/scroll-field/ScrollField.test.tsx) | Keyboard stepping, endpoints, validation and return from editing. Logical looping, fractional movement and recentring are shared. | parity + core/scroll-field · physical momentum remains manual. |
| [Search](../../packages/react/src/components/search/Search.test.tsx) | Stable field, repeated suggestions, arrows, Escape, blur, sticky overlay, fullscreen and scroll release. | interactions + repeatedContent + gallery integration + Sticky Navigation story |
| [SearchInput](../../packages/react/src/components/search/SearchInput.test.tsx) | Clear button, translated names, input focus and clearing once. | parity + repeatedContent |
| [Select](../../packages/react/src/components/select/Select.a11y.test.tsx) | Listbox and active IDs, dynamic options, selection, Enter and dismissal in both variants. | parity + interactions + core/options |
| [Sheets](../../packages/react/src/components/sheets/Sheets.a11y.test.tsx) | Inline sheets do not trap Tab or Escape. Modal contents survive reopening. | parity + repeatedContent |
| [Slider](../../packages/react/src/components/sliders/Slider.test.tsx) | Decimal, negative, computed and tiny steps, vertical labels, touch start and cancellation. Track split, stops and centered fill are shared. | parity + interactions + core/sliders + paired stories |
| [Snackbar](../../packages/react/src/components/snackbar/Snackbar.a11y.test.tsx) | A single announcement, content after reopening and the timeout after a previously paused action. | repeatedContent + publicAccessibility · spoken output remains manual. |
| [Tabs](../../packages/react/src/components/tabs/Tabs.a11y.test.tsx) | Distinct IDs across lists, associated panels, disabled tab skipping and panel content on return. | parity + interactions + repeatedContent |
| [TextField](../../packages/react/src/components/text-field/TextField.a11y.test.tsx) | Labels, described error text, recovery to helper text, controlled empty input and hydration. | parity + interactions + hydration |
| [TimePicker](../../packages/react/src/components/time-picker/TimePicker.a11y.test.tsx) | Translated 24-hour dial and arrow keys, switching to minutes and confirmation. Shared hour, minute and AM/PM conversions. | parity + core/time |
| [Tooltip](../../packages/react/src/components/tooltips/Tooltip.a11y.test.tsx) | Existing descriptions, persistent actions, focus and reopening with multiple actions. | parity + repeatedContent |
| [variants](../../packages/react/src/components/variants.test.tsx) | Standard sheets, mixed checkbox, repeated IDs, nested modals, scroll lock, hidden and inert children. | parity + interactions · variant-specific examples also run in the public registry. |
| [TextElement](../../packages/react/src/elements/common/TextElement.test.tsx) | Single slot uses the chosen heading directly. Multiple slots honor the wrapper and child elements. | parity + publicAccessibility |
