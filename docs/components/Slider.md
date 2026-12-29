# Slider / SliderDual

M3 Expressive sliders: 16px inset track (primary active /
secondary-container inactive, full outer corners, 2px inner), 4×44 pill
handle with a 6px gap on each side (narrows to 2px while pressed),
`on-secondary-container` stop indicator dots (4dp, 6dp from the end) and a
44×48 `inverse-surface` value indicator (`label-large`, 12dp above the
handle) on touch, hover and keyboard focus. `size` selects the M3E track scale — `xs` (16dp,
default), `s` (24), `m` (40), `l` (56), `xl` (96), with handle heights
44/44/52/68/108 and corners 8/8/12/16/28; the thick sizes (`m`/`l`/`xl`)
host an optional inset `icon` at the leading edge of the track, two-toned
to follow it (`on-primary` over the active track, `on-secondary-container`
over the inactive).
The [Material slider variants](https://m3.material.io/components/sliders/specs)
use native range inputs for Tab, arrows and Home/End. `Slider` supports
standard and centered tracks. `SliderDual` provides a range with two handles.

## Import

```tsx
import {Slider, SliderDual} from "react-material-expressive";
```

## API

```ts
interface SliderProps {
  centered?: boolean; // fill from the midpoint, default false
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  icon?: ReactNode; // inset leading icon (m/l/xl), two-toned by track
  labels?: SliderLabels; // accessible names
  max?: number;
  min?: number;
  size?: "xs" | "s" | "m" | "l" | "xl"; // M3E track scale (xs default)
  step?: number; // native step, default 1
  stops?: boolean; // intermediate marks at each step, default false
  vertical?: boolean; // bottom-to-top, default false
  onChange?: (value: number) => void;
  showLabel?: boolean; // value indicator (default true)
  tooltipChildren?: ReactNode; // suffix inside the indicator (e.g. "%")
  value?: number; // controlled
}

interface SliderLabels {
  label?: string; // aria-label (default "Slider")
}

interface SliderDualValue {
  max: number;
  min: number;
}
interface SliderDualProps {
  // same options except `centered` and `icon`, with:
  defaultValue?: SliderDualValue;
  labels?: SliderDualLabels; // accessible names
  onChange?: (value: SliderDualValue) => void;
  value?: SliderDualValue;
}

interface SliderDualLabels {
  label?: string; // base aria-label (default "Range slider")
  minimum?: string; // min handle suffix (default "minimum")
  maximum?: string; // max handle suffix (default "maximum")
  // each handle's aria-label = `${label} ${minimum|maximum}`
}
```

## Examples

```tsx
<Slider defaultValue={40} onChange={setVolume} />
<Slider min={0} max={100} step={10} stops tooltipChildren="%" />
<Slider centered min={-50} max={50} defaultValue={-10} labels={{label: "Balance"}} />
<Slider vertical size="m" icon={volumeIcon} labels={{label: "Volume"}} />
<SliderDual value={range} onChange={setRange} />
```

## Gotchas

- `Slider.onChange` receives a plain number; `SliderDual.onChange` a
  `{min, max}` pair (handles clamp to ±1 step of each other). Decimal steps preserve the precision
  of the step and the opposite handle when clamping.
- Touch shows the value for the active handle until release or cancellation.
  The bubble is decorative. The native range input exposes the current value
  even with `showLabel={false}`.
- Both sliders accept taps and clicks on the track as an alternative to
  dragging. On `SliderDual`, the midpoint between values splits the two
  native hit areas so the nearer handle responds. This works in RTL and
  bottom-to-top layouts. See [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- Sizes `xs`–`xl` are supported on both `Slider` and `SliderDual`; the
  inset `icon` is standard-`Slider` only (the range's active segment sits
  between the handles, so there's no fixed leading edge for it).
- The inset `icon` is two-toned like the stop indicators — `on-primary`
  over the active track, `on-secondary-container` over the inactive one —
  so it changes colour (rather than vanishing) as the handle crosses it.
- `centered` fills between the midpoint and the current value. With no
  supplied value it starts at the midpoint. Use a symmetric range and a step
  that includes the midpoint. Centered and dual tracks omit inset icons.
- Vertical sliders use the native vertical writing mode and increase from bottom
  to top. Override the default 16rem height with `className`. Material
  [recommends horizontal ranges](https://m3.material.io/components/sliders/guidelines)
  because two vertical handles can be harder to interpret.
- `step` controls snapping whether or not `stops` is enabled. Choose a step
  that divides the interval evenly and leaves enough room for the dots.
  The track omits intermediate dots when more than 200 would be needed.
  The handle hides the dot at the selected value. End dots remain visible
  on inactive tracks.
- **BREAKING:** the `aria-label` prop was replaced by `labels={{label}}`
  (`SliderDual` handle suffixes are `labels.minimum`/`labels.maximum`).
