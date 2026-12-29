# ScrollField

A [Material 3 Expressive scroll field](https://m3.material.io/components/scroll-fields/overview)
selects a value from an ordered set. Swipe, use a mouse wheel, tap a visible
neighbor or use the keyboard. The adjacent button switches to text entry.
For hours and minutes use [TimePicker.Inline](TimePicker.md), which coordinates
two fields and a shared input toggle.

## Examples

```tsx
import {ScrollField} from "react-material-expressive";

<ScrollField
  values={[10, 15, 20, 25, 30]}
  defaultValue={20}
  labels={{label: "Temperature in degrees Celsius"}}
/>;

<ScrollField
  values={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
  size="medium"
  loop
  value={day}
  onChange={setDay}
  labels={{label: "Weekday"}}
/>;
```

## API

```ts
interface ScrollFieldProps<T extends number | string = number | string> {
  className?: string; // field sizing and styling
  defaultValue?: T; // uncontrolled, defaults to the first option
  disabled?: boolean;
  input?: boolean; // start in direct-entry mode
  labels?: ScrollFieldLabels;
  loop?: boolean; // wrap past the first and last options
  onChange?: (value: T) => void;
  size?: "small" | "medium" | "large"; // default small
  value?: T; // controlled
  values: readonly T[];
}

interface ScrollFieldLabels {
  label?: string; // "Value"
  error?: string; // "Choose a listed value"
  switchToInput?: string; // "Switch to keyboard input"
  switchToScroll?: string; // "Switch to scroll"
}
```

## Sizing

The [token table](https://m3.material.io/components/scroll-fields/specs)
sets a 200px default height, 120px minimum height and 16px corners.
Choose a size based on the number of digits.

| Size   | Digits | Minimum width |
| ------ | ------ | ------------- |
| Small  | 1–2    | 100px         |
| Medium | 3      | 120px         |
| Large  | 4      | 186px         |

The medium field defaults to 144px wide per the
[usage guidance](https://m3.material.io/components/scroll-fields/guidelines).
The token for `md.comp.scroll-field.container-3-digits.min-width` allows it to
shrink to 120px. Give longer strings more room with `className`.

## Behavior and accessibility

- Unselected wheel values use `outline` on `surface-container-lowest`
  [as specified by Material](https://m3.material.io/components/scroll-fields/specs).
  Keep at least 4.5:1 contrast for these large values when theming the wheel.
- Supply a short list of unique numbers or strings in display order.
  An empty list renders nothing. If the selection disappears, the first
  remaining option is displayed.
- Provide a specific `labels.label` for each field. The wheel exposes a
  single spinbutton and announces the selected value. Up selects the previous
  item and Down selects the next. Home and End jump to either edge.
- Native scrolling preserves touch momentum and snaps to the nearest row.
  The labels scale as they approach the center without resizing the snap
  targets. Reduced motion keeps the two type sizes without interpolation.
- Loops keep complete copies of the options on both sides so a swipe can
  travel through several turns. The wheel returns to an equivalent position
  after [scrollend](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollend_event)
  or an idle period on older browsers. `onChange` fires when the centered
  option changes, including during movement. Re-centering is silent.
- Keep a stable `values` array for controlled fields when the list stays
  the same. This lets the wheel reuse its rendered labels across updates.
- Press Enter or Space on the wheel to start typing. The first matching
  string completes on its initial letter. Numeric input must match a listed
  value. Unmatched input displays an error and keeps the last valid selection.
  Press Enter on a valid value to return to the wheel. The toggle also lets
  users discard invalid text. See the [accessibility guidance](https://m3.material.io/components/scroll-fields/accessibility).
