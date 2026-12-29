# Search / SearchInput / SearchItem

[Material search](https://m3.material.io/components/search/specs) uses the contained style.
The default `auto` layout uses full-screen search at [compact widths](https://m3.material.io/foundations/layout/breakpoints/compact) below 600 CSS pixels when
a results slot is supplied and docked search otherwise. Pass `layout="docked"`
or `layout="full-screen"` to override it. The field keeps its value on open.

**Migration.** Remove `divided`. Put custom results styles on
`resultClassName` because the docked panel can live outside the bar's DOM tree.

## Import

```tsx
import {Search, SearchInput} from "react-material-expressive";
```

## API

```ts
interface SearchProps {
  children: ReactNode; // the bar content (SearchInput)
  className?: string;
  layout?: "auto" | "docked" | "full-screen";
  labels?: SearchLabels; // back, search and results
  result?: ReactNode; // Search.Item list shown while open
  resultClassName?: string;
}

interface SearchLabels {
  back?: string;
  search?: string;
  results?: string;
}

interface SearchInputProps extends Omit<
  ComponentProps<"input">,
  "placeholder" | "size"
> {
  className?: string;
  clearable?: boolean; // trailing clear (×) button when there's a value
  inputClassName?: string;
  labels?: SearchInputLabels; // accessible names
  leftElement?: ReactNode; // 56px slot (search icon / back)
  onClear?: () => void; // called after the clear button empties the input
  rightElement?: ReactNode; // flexible trailing slot — wins over clear
}

interface SearchInputLabels {
  clear?: string; // clear-button aria-label (default "Clear")
  placeholder?: string; // input placeholder (default "Search")
}

interface SearchItemProps {
  children?: ReactNode;
  className?: string;
  label?: ReactNode;
  leftElement?: ReactNode; // 24px box
  onClick?: MouseEventHandler<HTMLButtonElement>;
  rightElement?: ReactNode;
}
```

`Search.Input` and `Search.Item` are also exposed as statics.

## Example

```tsx
<Search
  result={
    <>
      <Search.Item
        label="Recent query"
        leftElement={<MaterialSymbol name="history" />}
        onClick={pick}
      />
      <Search.Item
        label="Trending"
        leftElement={<MaterialSymbol name="trending_up" />}
      />
    </>
  }>
  <SearchInput
    clearable
    labels={{placeholder: "Search"}}
    leftElement={<MaterialSymbol name="search" />}
    onChange={onQuery}
  />
</Search>
```

## Gotchas

- `SearchInput` is transparent — the `Search` wrapper owns the container
  color/shape. Standalone bars: wrap in `Search` without `result`.
- Search bars don't float labels (M3); the placeholder stays visible.
- `clearable` renders a trailing clear (×) button while the input has a value
  (controlled or uncontrolled; clearing refocuses the input and fires
  `onClear`). It hides the inconsistent native `type=search` clear, and a
  `rightElement` takes precedence over it.
- The resting bar has no overlay z-index and can shrink inside cards.
  On focus, an obscured field scrolls into view. While docked results
  are open the field shares their elevation, including when the scroll
  container has no room to move. Dismissal releases the field immediately. The docked
  panel uses `--md-sys-z-dropdown` in a portal, matches the field width and
  flips above the anchor when there is more room there. A fixed, non-interactive
  scrim dims the page behind the field without tracking its coordinates.
  The panel follows the field vertically via [CSS anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Using)
  where supported. Other browsers use measured coordinates on scroll and resize.
  Avoid putting a z-index on the bar. A fixed NavigationBar should use
  `z-[var(--md-sys-z-sticky)]`.
- The [docked view height](https://m3.material.io/components/search/specs)
  is measured across the field and its results. The 240dp minimum includes
  a 56dp field and 2dp gap, leaving a 182dp minimum panel when space permits.
  A short list can have space below it. The full view is capped at two thirds
  of the viewport height.
- The searchbox uses the hint as its default accessible name. Override
  `aria-label` or `aria-labelledby` on the input as needed. The trailing slot
  can contain multiple controls. An explicit trailing slot takes priority over Clear.
- Arrow keys move between results and the field. Escape closes and refocuses
  the input. Activating an item dismisses the view unless its handler prevents
  default. Full-screen search locks page scrolling and traps Tab. The
  [Back action](https://m3.material.io/components/search/guidelines) and
  result selection return focus to the bar without reopening the keyboard.
  The input stays mounted. Tab enters it again.
- The full-screen surface covers the entire layout viewport, including
  while the on-screen keyboard opens or closes. Only the field and results
  area follow the [visual viewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport).
  The field stays above the scrollable list. Without VisualViewport, the
  content fills the dialog. The browser retains control of pinch zoom.
- For local themes, style the portal host or override the results classes.
  The default portal host is the closest modal or the document body.
