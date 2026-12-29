# TimePicker

Choose a time to the nearest minute. [M3 Expressive](https://m3.material.io/components/time-pickers/specs)
supports scroll and keyboard input both inline and in dialogs. The clock dial
is modal only. All three variants support 12-hour and 24-hour display.
The scroll variant uses the same [wheel colors and contrast requirements](ScrollField.md#behavior-and-accessibility)
as `ScrollField`.

| Placement           | Initial mode                        | Input toggle                   | Commit                                                              |
| ------------------- | ----------------------------------- | ------------------------------ | ------------------------------------------------------------------- |
| `TimePicker`        | `dial` (default), `scroll`, `input` | Dial ↔ input or scroll ↔ input | **OK** confirms the draft. Cancel, Escape and the scrim discard it. |
| `TimePicker.Inline` | `scroll` (default), `input`         | Scroll ↔ input                 | Each valid edit calls `onChange`.                                   |

## Examples

```tsx
import {useState} from "react";
import {Button, TimePicker, type TimeValue} from "react-material-expressive";

function Alarm() {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState<TimeValue>({hours: 18, minutes: 30});
  return (
    <>
      <TimePicker.Inline hourCycle={24} value={time} onChange={setTime} />
      <Button onClick={() => setOpen(true)}>Set alarm</Button>
      <TimePicker
        isVisible={open}
        variant="dial"
        orientation="horizontal"
        hourCycle={24}
        value={time}
        onClose={() => setOpen(false)}
        onConfirm={setTime}
      />
    </>
  );
}
```

## API

```ts
interface TimeValue {
  hours: number; // 0–23 in both display cycles
  minutes: number; // 0–59
}

interface TimePickerProps {
  hourCycle?: 12 | 24; // default 12
  input?: boolean; // shorthand for variant="input"
  isVisible: boolean;
  labels?: TimePickerLabels;
  onClose: () => void;
  onConfirm?: (value: TimeValue) => void;
  orientation?: "horizontal" | "vertical"; // dial only, default vertical
  value?: TimeValue; // initial draft, defaults to noon
  variant?: "dial" | "input" | "scroll"; // takes precedence over input
}

interface TimePickerInlineProps {
  defaultValue?: TimeValue; // uncontrolled, defaults to noon
  disabled?: boolean;
  hourCycle?: 12 | 24;
  labels?: TimePickerLabels;
  onChange?: (value: TimeValue) => void;
  value?: TimeValue; // controlled
  variant?: "scroll" | "input";
}

interface TimePickerLabels {
  am?: string;
  cancel?: ReactNode;
  confirm?: ReactNode;
  hour?: string;
  hourError?: string;
  minute?: string;
  minuteError?: string;
  pm?: string;
  supporting?: ReactNode; // accessible name, default "Select time"
  switchToDial?: string;
  switchToInput?: string;
  switchToScroll?: string;
}
```

## Behavior and accessibility

- The [Expressive update](https://m3.material.io/components/time-pickers/overview)
  removes the visible headline. `labels.supporting` still names the dialog or
  inline group for assistive technology.
- The dial uses a 256px face, 48px handle and 2px track. In 24-hour mode,
  the outer ring covers 00–11 and the inner ring covers 12–23. In 12-hour
  mode the native AM/PM radio group changes the period. Pass the user's
  preferred cycle explicitly.
- The modal initially focuses the hour field. Use arrows to switch fields,
  then Enter to focus the dial. Right or Down advances clockwise, Left or Up
  reverses. A tap, drag release, Enter or Space advances from hours to minutes.
  See [keyboard guidance](https://m3.material.io/components/time-pickers/accessibility).
- Scroll uses the same wheel as [ScrollField](ScrollField.md). The hour
  and minute wheels move independently and retain their rendered rows while
  scrolling. The centered value updates immediately, even if the gesture
  has just ended. The adjacent keyboard button switches both fields to
  direct entry. Invalid input shows
  a field-specific error and disables **OK**. Switching back discards invalid
  text and keeps the last valid time.
- The inline mode toggle reserves its full 48px target. In a 320px row
  the 12-hour fields and toggle fit together. With less room the toggle
  wraps below the fields, keeping both input modes available.
- The horizontal dial wraps when space is limited. Use inline scroll or
  input when the available height cannot accommodate the clock, as described
  in the [adaptive guidance](https://m3.material.io/components/time-pickers/guidelines).
