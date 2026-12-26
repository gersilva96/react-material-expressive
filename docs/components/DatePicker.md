# DatePicker

M3 date pickers built over the library's `Dialog` / `InputOutlined`
primitives, controllable and presentational (native `Date`, no date
dependency, locale via `Intl`). See the [Material date picker guidelines](https://m3.material.io/components/date-pickers/guidelines).

- **`DatePicker`** — modal calendar with month and year grids and a keyboard-input toggle. Selection is drafted
  and committed on **OK**.
- **`DatePicker.Docked`** — enter a date directly, or open a dropdown calendar with the calendar button.
- **`DateRangePicker`** — choose the start and end on the calendar or type both dates with `input`. The days between the endpoints use `secondary-container`.

## Import

```tsx
import {DatePicker, DateRangePicker} from "react-material-expressive";
```

## API

```ts
interface DatePickerProps {
  input?: boolean; // start in keyboard-input mode
  isVisible: boolean;
  labels?: DatePickerLabels; // every user-facing string (see below)
  locale?: string; // Intl locale; default system
  max?: Date | null;
  min?: Date | null;
  onClose: () => void;
  onConfirm?: (date: Date | null) => void; // OK
  value?: Date | null;
  weekStartsOn?: number; // 0 = Sunday … 6 = Saturday (default 0)
}

// All text lives in `labels` — each key optional, English defaults shown.
interface DatePickerLabels {
  supporting?: ReactNode; // "Select date"
  cancel?: ReactNode; // "Cancel"
  confirm?: ReactNode; // "OK"
  inputLabel?: string; // "Date"
  inputPlaceholder?: string; // default follows locale order
  invalidDate?: string; // "Enter a valid date"
  switchToCalendar?: string; // aria (input→calendar toggle)
  switchToInput?: string; // aria (calendar→input toggle)
  previousMonth?: string; // aria "Previous month"
  nextMonth?: string; // aria "Next month"
  selectMonth?: string; // aria "Select month"
  selectYear?: string; // aria "Select year"
}

interface DatePickerDockedProps {
  className?: string;
  error?: boolean; // error state on the field
  errorText?: ReactNode; // error message below the field
  labels?: DatePickerDockedLabels; // field, openCalendar, invalidDate and calendar labels
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onChange?: (date: Date | null) => void;
  supportingText?: ReactNode; // helper text below the field
  value?: Date | null;
  weekStartsOn?: number;
}

type DateRange = [Date | null, Date | null];
interface DateRangePickerProps {
  fullScreen?: boolean; // vertically scrolling calendar with Save and Close
  input?: boolean; // start with two editable fields
  isVisible: boolean;
  // supporting, cancel, confirm, close, save, start, end, invalidDate, invalidRange,
  // switchToCalendar, switchToInput and calendar labels
  labels?: DateRangePickerLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onClose: () => void;
  onConfirm?: (range: DateRange) => void;
  value?: DateRange;
  weekStartsOn?: number;
}
```

## Example

```tsx
const [open, setOpen] = useState(false);
const [date, setDate] = useState<Date | null>(null);

<Button onClick={() => setOpen(true)}>Pick a date</Button>
<DatePicker
    isVisible={open}
    onClose={() => setOpen(false)}
    onConfirm={setDate}
    value={date}
/>;

// Docked, with validation
<DatePicker.Docked
    value={date}
    onChange={setDate}
    error={submitted && !date}
    errorText="Pick a date"
/>;
```

## Behavior and accessibility

- **Modal selection** drafts changes. **OK** confirms, while Cancel, Escape
  and the scrim discard them. A range requires two valid endpoints in
  chronological order. Selecting the same day twice is allowed. Switching to
  calendar mode discards invalid text and preserves the last valid draft.
- **Docked selection** commits a day immediately. Text entry commits on
  Enter or blur. An empty input clears the value. The calendar button is the
  entry point for the popup. Escape or selecting a date returns focus to
  this button. Typing in the field leaves the popup closed.
- **Native forms** reject malformed, impossible or out-of-range text in
  `DatePicker.Docked` even before the field loses focus. While the draft is
  invalid, `form.checkValidity()` returns `false`, normal submission is blocked,
  and `onChange` does not replace the last committed date. Enter or blur shows
  the error. Correcting or clearing the text restores validity. Opening the
  calendar discards the draft and clears its error. The native message uses
  `labels.invalidDate` and falls back to “Enter a valid date” for an empty label.
- **Text entry** accepts Gregorian dates in locale order or year-month-day,
  with Latin digits, a four-digit year from 1000 through 9999 and slash, dot,
  dash or space separators. For example, `17/8/2026` in `es-AR` and
  `2026-08-17` both select August 17 at local midnight. Formatting happens
  after Enter or blur. `min` and `max` are inclusive and apply to typed
  dates and calendar selection.
- **Labels** include `selectMonth`, `selectYear`, `previousMonth` and
  `nextMonth` across all pickers. Localize validation with `invalidDate`
  and the range picker's `invalidRange`. Docked fields also accept external
  `error`, `errorText` and `supportingText`.
- **Keyboard navigation** follows the [Material accessibility guidance](https://m3.material.io/components/date-pickers/accessibility).
  Each grid has one tab stop. Arrow keys move by cell or row, Page Up and
  Page Down move by month, and adding Shift moves by year. Short months
  clamp to the last available day. Home and End move to the first and last
  available days of the displayed month. Shift + M or Shift + Y switches
  to the month or year grid. Enter or Space activates the focused button.

## Full-screen date ranges

For [compact windows](https://m3.material.io/components/date-pickers/guidelines),
`fullScreen` opens a full-viewport dialog. Scroll vertically through months
with a pinned weekday row. The same arrows and month/year shortcuts work
across month boundaries. The calendar mounts at most seven months at once,
the current month and three neighbors on either side, clipped by `min` and
`max`. It maintains one tabbable date across this window.

The header provides **Save** (`labels.save`) and a close icon
(`labels.close`). Use `input` to start with the two text fields. Without
`fullScreen` the dialog shows one month at a time with **Cancel** and **OK**.

```tsx
<DateRangePicker
  fullScreen
  isVisible={open}
  onClose={() => setOpen(false)}
  onConfirm={setRange}
  value={range}
/>
```
