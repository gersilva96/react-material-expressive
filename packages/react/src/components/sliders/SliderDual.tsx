import {CSSProperties, ReactNode} from "react";
import {cn} from "../../utils/helpers";
import {useControlled} from "../../utils/_useControlled";
import {useSliderTouch} from "./_useSliderTouch";
import {SliderTrack, axisClass, centerClass, position} from "./_SliderTrack";
import {SLIDER_SIZES, SliderSize} from "@material-expressive/core/sliders";

export interface SliderDualValue {
  max: number;
  min: number;
}

export interface SliderDualLabels {
  /** Base accessible name; each handle appends its suffix. Default "Range slider". */
  label?: string;
  /** Suffix for the upper handle's aria-label. Default "maximum". */
  maximum?: string;
  /** Suffix for the lower handle's aria-label. Default "minimum". */
  minimum?: string;
}

const SLIDER_DUAL_LABELS: Required<SliderDualLabels> = {
  label: "Range slider",
  maximum: "maximum",
  minimum: "minimum",
};

export interface SliderDualProps {
  className?: string;
  defaultValue?: SliderDualValue;
  disabled?: boolean;
  /** Customizable accessible names. */
  labels?: SliderDualLabels;
  max?: number;
  min?: number;
  /** Fires with the next {min, max} pair. */
  onChange?: (value: SliderDualValue) => void;
  /** Show value indicators on touch, hover and keyboard focus. Default true. */
  showLabel?: boolean;
  /** M3E track size: `xs` (default), `s`, `m`, `l`, `xl`. (The inset icon
   * is single-slider only.) */
  size?: SliderSize;
  step?: number;
  /** Show discrete stops at step intervals. */
  stops?: boolean;
  /** Bottom-to-top range. Override the default 16rem height with className. */
  vertical?: boolean;
  /** Suffix rendered inside the value indicators. */
  tooltipChildren?: ReactNode;
  value?: SliderDualValue;
}

// Shift decimal exponents before doing arithmetic. Multiplying by a power
// of ten can itself introduce rounding at fine step sizes.
function shiftDecimal(value: number, places: number) {
  const [coefficient, exponent = "0"] = String(value).split("e");
  return Number(coefficient + "e" + (Number(exponent) + places));
}

function decimalPlaces(value: number) {
  const [coefficient, exponent = "0"] = String(value).split("e");
  return Math.max(
    0,
    (coefficient.split(".")[1]?.length ?? 0) - Number(exponent),
  );
}

function stepFrom(value: number, delta: number, origin: number) {
  if (Number.isInteger(delta) && Number.isInteger(value)) return value + delta;
  let precision = Math.max(decimalPlaces(origin), decimalPlaces(delta));
  let units = shiftDecimal(value, precision);
  const rounded = Math.round(units);
  // Ignore floating point noise on the grid, but retain genuinely finer
  // precision on a controlled handle (including a non-aligned maximum).
  if (Math.abs(units - rounded) <= Number.EPSILON * Math.abs(units))
    units = rounded;
  else {
    precision = Math.max(precision, decimalPlaces(value));
    units = shiftDecimal(value, precision);
  }
  const step = shiftDecimal(delta, precision);
  const next = units + step;
  return Number.isSafeInteger(units) &&
    Number.isSafeInteger(step) &&
    Number.isSafeInteger(next)
    ? shiftDecimal(next, -precision)
    : value + delta;
}

const rangeInput =
  "absolute inset-0 size-full cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed " +
  "[&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full " +
  "[&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent";

/**
 * M3 Expressive range slider: 16px inset track, two 4x44 handles with 6px
 * gaps, stop indicators at both ends and inverse-surface value indicators.
 * Controllable via `value` ({min, max}) + `onChange`.
 */
function SliderDual({
  className,
  defaultValue,
  disabled,
  labels,
  max = 100,
  min = 0,
  onChange,
  showLabel = true,
  size = "xs",
  step,
  stops,
  vertical = false,
  tooltipChildren,
  value: valueProp,
}: SliderDualProps) {
  const l = {...SLIDER_DUAL_LABELS, ...labels};
  const [val, setVal] = useControlled<SliderDualValue>(
    valueProp,
    defaultValue ?? {max, min},
  );
  const {active, touchProps} = useSliderTouch();
  const sz = SLIDER_SIZES[size];
  const stepSize = step ?? 1;
  const range = max > min ? max - min : 1;
  const minPct = ((val.min - min) / range) * 100;
  const maxPct = ((val.max - min) / range) * 100;
  const update = (next: SliderDualValue) => {
    setVal(next);
    onChange?.(next);
  };

  const indicator = (edge: "min" | "max", pct: number, peer: string) => (
    <span
      aria-hidden
      className={cn(
        // Expressive value indicator: 44dp tall, 48dp min-width,
        // label-large, 12dp above the handle (SliderTokens).
        "bg-inverse-surface pointer-events-none absolute flex h-11 min-w-12 items-center justify-center rounded-full px-2 text-label-large text-inverse-on-surface opacity-0 transition-opacity",
        centerClass(vertical),
        vertical ? "left-full ml-3" : "bottom-full mb-3",
        active ? active === edge && "opacity-100" : peer,
      )}
      style={{insetInlineStart: position(pct)}}>
      <span className="relative flex items-center gap-0.5 [writing-mode:horizontal-tb] [direction:ltr]">
        {val[edge]}
        {tooltipChildren}
      </span>
    </span>
  );

  const handle = (edge: "min" | "max", pct: number, peer: string) => (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute [inline-size:4px] rounded-full transition-[inline-size] duration-100 ease-emphasized",
        centerClass(vertical),
        disabled ? "bg-on-surface/38" : "bg-primary",
        active === edge && !disabled && "[inline-size:2px]",
        peer,
      )}
      style={{insetInlineStart: position(pct), blockSize: sz.handle}}
    />
  );

  return (
    <div
      className={cn(
        "relative isolate flex items-center",
        axisClass(vertical),
        className,
      )}
      style={{blockSize: sz.handle}}>
      <SliderTrack
        size={size}
        disabled={disabled}
        vertical={vertical}
        start={minPct}
        end={maxPct}
        handles={[minPct, maxPct]}
        stopStep={stops ? (stepSize / range) * 100 : undefined}
      />
      <input
        aria-orientation={vertical ? "vertical" : undefined}
        {...touchProps("min")}
        aria-label={`${l.label} ${l.minimum}`}
        className={cn(
          vertical && "[writing-mode:vertical-lr] [direction:rtl]",
          "peer/min z-10 opacity-0",
          rangeInput,
        )}
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => {
          const next = Math.min(
            Number(event.target.value),
            stepFrom(val.max, -stepSize, min),
          );
          update({...val, min: next});
        }}
        step={step}
        type="range"
        value={val.min}
      />
      {/* Keep both native tracks full-length. Only the upper input's hit
          area is clipped, so taps reach the closer handle without dragging. */}
      <input
        aria-orientation={vertical ? "vertical" : undefined}
        {...touchProps("max")}
        aria-label={`${l.label} ${l.maximum}`}
        className={cn(
          vertical && "[writing-mode:vertical-lr] [direction:rtl]",
          "peer/max z-10 opacity-0",
          rangeInput,
          vertical
            ? "[clip-path:inset(0_0_var(--slider-midpoint)_0)]"
            : "[clip-path:inset(0_0_0_var(--slider-midpoint))] rtl:[clip-path:inset(0_var(--slider-midpoint)_0_0)]",
        )}
        style={
          {"--slider-midpoint": (minPct + maxPct) / 2 + "%"} as CSSProperties
        }
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => {
          const next = Math.max(
            Number(event.target.value),
            stepFrom(val.min, stepSize, min),
          );
          update({...val, max: next});
        }}
        step={step}
        type="range"
        value={val.max}
      />
      {/* handles (4x44 narrowing to 2 pressed) */}
      {handle(
        "min",
        minPct,
        "peer-active/min:[inline-size:2px] peer-focus-visible/min:outline-3 peer-focus-visible/min:outline-offset-2 peer-focus-visible/min:outline-secondary",
      )}
      {handle(
        "max",
        maxPct,
        "peer-active/max:[inline-size:2px] peer-focus-visible/max:outline-3 peer-focus-visible/max:outline-offset-2 peer-focus-visible/max:outline-secondary",
      )}
      {showLabel && !disabled ? (
        <>
          {indicator(
            "min",
            minPct,
            "peer-hover/min:opacity-100 peer-focus-visible/min:opacity-100 peer-active/min:opacity-100",
          )}
          {indicator(
            "max",
            maxPct,
            "peer-hover/max:opacity-100 peer-focus-visible/max:opacity-100 peer-active/max:opacity-100",
          )}
        </>
      ) : null}
    </div>
  );
}

export {SliderDual};
