# Text fields — InputOutlined / InputFilled / TextFieldOutlined / TextFieldFilled

[Expressive text fields](https://m3.material.io/components/text-fields/specs)
use a 56dp minimum height, rounded medium corners and an in-container
label. Icons occupy 24dp with 16dp padding and a 16dp gap to the text.
`Input*` uses a single-line input. `TextField*` uses a textarea.

## Import

```tsx
import {
  InputFilled,
  InputOutlined,
  TextFieldFilled,
  TextFieldOutlined,
} from "react-material-expressive";
```

## API (shared shape)

```ts
interface InputOutlinedProps extends Omit<ComponentProps<"input">, "size"> {
  className?: string; // wrapper
  error?: boolean;
  errorText?: ReactNode; // replaces supportingText while error
  inputClassName?: string;
  label?: string; // floating label
  leftElement?: ReactNode; // 24px icon box
  rightElement?: ReactNode;
  prefixText?: string;
  suffixText?: string;
  supportingText?: ReactNode;
}
// InputFilled: same. TextField*: extends ComponentProps<"textarea"> (rows = 4).
```

Controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) both
work — the float state tracks either.

## Anatomy notes

- The filled surface uses `surface-container`. Outlined fields use
  `outline-variant`. Both float the label inside the container and use
  a primary focus ring. The previous notch and underline are removed.
- Use `prefixText` and `suffixText` for units or currency. Include essential
  units in the accessible label. Affixes appear when the label floats.
- `placeholder` only shows while the label is floated (or when no label).
- In the [Material error state](https://m3.material.io/components/text-fields/specs)
  the label uses `error` on `error-container`. The hover layer uses `on-error`.
  The default label pair meets 7:1 in light and dark modes.
  The outline, supporting text and trailing icon (`rightElement`) use `error`.
  The leading icon (`leftElement`) stays `on-surface-variant`.
  A trailing icon that draws with `currentColor` picks this up automatically.
- The float animation is a transform-only tween between two label copies
  (the @material/web technique) — font-size never interpolates, so the
  text doesn't re-rasterize mid-motion.

## Example

```tsx
<InputOutlined
    label="Email"
    leftElement={<MaterialSymbol name="mail" />}
    placeholder="you@example.com"
    supportingText="We never share it"
    type="email"
/>
<InputFilled error errorText="Taken" label="Username" defaultValue="grace" />
<TextFieldOutlined label="Message" rows={5} />
```

## Gotchas

- Pass `label` for the M3 look; with only `placeholder` they behave as
  plain fields.
- `disabled` follows M3 (38% content, 10% filled container).
