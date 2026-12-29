import {ReactNode} from "react";
import {cn} from "../../utils/helpers";
import {useControlled} from "../../utils/_useControlled";
import {useSliderTouch} from "./_useSliderTouch";
import {SliderTrack, axisClass, centerClass, position} from "./_SliderTrack";
import {SLIDER_SIZES, SliderSize} from "@material-expressive/core/sliders";

export interface SliderLabels {
  /** Accessible name (aria-label) for the range input. Default "Slider". */
  label?: string;
}

const SLIDER_LABELS: Required<SliderLabels> = {label: "Slider"};

export interface SliderProps {
  /** Fill from the midpoint rather than the minimum. */
  centered?: boolean;
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  /** Inset leading icon for the thick M3E sizes (`m`/`l`/`xl`); two-toned
   * to follow the track (on-primary over active, on-secondary-container
   * over inactive). */
  icon?: ReactNode;
  /** Customizable accessible name. */
  labels?: SliderLabels;
  max?: number;
  min?: number;
  /** Fires with the next numeric value. */
  onChange?: (value: number) => void;
  /** Show the value indicator on touch, hover and keyboard focus. Default true. */
  showLabel?: boolean;
  /** M3E track size: `xs` (default), `s`, `m`, `l`, `xl`. */
  size?: SliderSize;
  step?: number;
  /** Show discrete stops at step intervals. */
  stops?: boolean;
  /** Bottom-to-top range. Override the default 16rem height with className. */
  vertical?: boolean;
  /** Suffix rendered inside the value indicator. */
  tooltipChildren?: ReactNode;
  value?: number;
}

/**
 * M3 Expressive continuous slider: inset track with a 6px gap around the 4dp
 * handle, an on-secondary-container stop indicator on the inactive track and
 * a 44×48 inverse-surface value indicator on touch, hover and keyboard focus. `size` selects the
 * track scale (xs–xl); the thick sizes (m/l/xl) host an optional inset
 * `icon`. Controllable via `value` + `onChange`.
 */
function Slider({
  centered = false,
  className,
  defaultValue,
  disabled,
  icon,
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
}: SliderProps) {
  const l = {...SLIDER_LABELS, ...labels};
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue ?? (centered ? (min + max) / 2 : min),
  );
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const origin = centered ? 50 : 0;
  const {active, touchProps} = useSliderTouch();
  const sz = SLIDER_SIZES[size];

  return (
    <div
      className={cn(
        "relative isolate flex items-center",
        axisClass(vertical),
        className,
      )}
      style={{blockSize: sz.handle}}>
      <input
        {...touchProps()}
        aria-orientation={vertical ? "vertical" : undefined}
        aria-label={l.label}
        className={cn(
          vertical && "[writing-mode:vertical-lr] [direction:rtl]",
          "peer absolute inset-0 z-10 size-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-not-allowed",
        )}
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => {
          const next = Number(event.target.value);
          setValue(next);
          onChange?.(next);
        }}
        step={step}
        type="range"
        value={value}
      />
      <SliderTrack
        size={size}
        disabled={disabled}
        vertical={vertical}
        start={Math.min(origin, pct)}
        end={Math.max(origin, pct)}
        handles={[pct]}
        icon={!centered && icon}
        stopStep={
          stops && max > min ? ((step ?? 1) / (max - min)) * 100 : undefined
        }
      />
      {/* handle (4dp wide, height per size, narrowing to 2 pressed) */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute [inline-size:4px] rounded-full transition-[inline-size] duration-100 ease-emphasized peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary peer-active:[inline-size:2px]",
          centerClass(vertical),
          active && !disabled && "[inline-size:2px]",
          disabled ? "bg-on-surface/38" : "bg-primary",
        )}
        style={{insetInlineStart: position(pct), blockSize: sz.handle}}
      />
      {/* value indicator: 44dp tall, 48dp min-width, label-large, 12dp
       * above the handle (inverse-surface, SliderTokens) */}
      {showLabel && !disabled ? (
        <span
          aria-hidden
          className={cn(
            "bg-inverse-surface pointer-events-none absolute flex h-11 min-w-12 items-center justify-center rounded-full px-2 text-label-large text-inverse-on-surface transition-opacity",
            active
              ? "opacity-100"
              : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100 peer-active:opacity-100",
            centerClass(vertical),
            vertical ? "left-full ml-3" : "bottom-full mb-3",
          )}
          style={{insetInlineStart: position(pct)}}>
          <span className="relative flex items-center gap-0.5 [writing-mode:horizontal-tb] [direction:ltr]">
            {value}
            {tooltipChildren}
          </span>
        </span>
      ) : null}
    </div>
  );
}

export {Slider};
