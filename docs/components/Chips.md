# Chips

Use [Material 3 Expressive chips](https://m3.material.io/components/chips/overview)
to filter results or represent user input. The 32dp visual container uses
`label-large`, a 12dp resting radius and a fully rounded selected shape.
People chips stay round. Icons use the label color and an 18dp box, or
24dp for a leading avatar. The gap between elements is 4dp.

## Migration

`filter` is now the default. Replace `variant="assist"`, `variant="suggestion"`
and implicit action chips with an extra-small, square button. Choose
`variant="elevated"` for the elevated treatment.

```tsx
import {Button, Chips} from "react-material-expressive";

<Button size="xs" shape="square" variant="outlined" onClick={addToCalendar}>
  Add to calendar
</Button>;
```

## API

`Chips` forwards native button props, including the ref, to the primary action.
Its default button type is `button`.

| Prop                          | Type                                              | Behavior                                                                 |
| ----------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------ |
| `variant`                     | `"filter" \| "input"`                             | Filter by default                                                        |
| `selected`                    | `boolean`                                         | Controlled selection, initially false when omitted                       |
| `text`                        | `string`                                          | Label when children are omitted                                          |
| `leftElement`, `rightElement` | `ReactNode`                                       | Decorative icons. A filter check replaces the leading icon when selected |
| `avatar`                      | `boolean`                                         | Input chip with a round leading image                                    |
| `elevated`                    | `boolean`                                         | Filter chip with level 1 shadow, rising to level 2 on hover              |
| `onRemove`                    | `MouseEventHandler<HTMLButtonElement>`            | Adds an independent remove button. Provide this for input chips          |
| `onTrailingClick`             | `MouseEventHandler<HTMLButtonElement>`            | Independent filter action, usually a menu. Removal takes priority        |
| `trailingProps`               | `aria-haspopup`, `aria-controls`, `aria-expanded` | Popup attributes for the trailing button                                 |
| `labels`                      | `ChipsLabels`                                     | Override `remove` (Remove) and `options` (More options)                  |

The outlined style uses `outline-variant` and `on-surface-variant`.
Selection uses `secondary-container` with `on-secondary-container`.
The wrapper reserves 48dp of height. Dual actions use an 88dp minimum
visual width and separate 48dp targets. Leave 8dp between adjacent chips
or use `Chips.Group` to handle spacing and reflow.

## Selection and keyboard

`Chips.Group` accepts div props and `selection="multiple"` (default) or
`selection="single"`. Name the group with `aria-label` or `aria-labelledby`.
The app controls `selected` and updates it from `onClick`. In a single-choice
group, select exactly one value. The primary buttons become radios and
arrow keys activate the focused choice. Multiple choices are toggle buttons
with `aria-pressed`.

```tsx
const [day, setDay] = useState("Today");

<Chips.Group aria-label="Choose a day" selection="single">
  {["Today", "Tomorrow"].map((item) => (
    <Chips key={item} onClick={() => setDay(item)} selected={day === item}>
      {item}
    </Chips>
  ))}
</Chips.Group>;
```

Tab enters a group once. Arrow keys move between enabled actions, including
the trailing button. Home and End jump to the first and last. Enter and
Space activate the focused action. Backspace or Delete removes a focused
input chip with `onRemove`. The primary and trailing buttons are siblings.
Disabling the chip disables both.

```tsx
<Chips
  variant="input"
  avatar
  leftElement={<Avatar name="Ada" size={24} />}
  onRemove={() => remove(id)}
  labels={{remove: "Remove recipient"}}>
  Ada
</Chips>

<Chips
  selected={enabled}
  onClick={toggleDistance}
  labels={{options: "Change distance"}}
  trailingProps={{"aria-haspopup": "menu", "aria-expanded": open}}
  onTrailingClick={openMenu}>
  Within 5 km
</Chips>
```

The app owns editing, reordering and menu contents. See the
[chip specs](https://m3.material.io/components/chips/specs) and
[keyboard guidance](https://m3.material.io/components/chips/accessibility).
