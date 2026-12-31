import {type VNodeChild} from "vue";
import {defineControl, useControlled, lengths} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useSliderTouch} from "./_useSliderTouch";
import {SliderTrack, axisClass, centerClass, position} from "./_SliderTrack";
import {
  SLIDER_SIZES,
  SliderSize,
  sliderLayout,
} from "@material-expressive/core/sliders";
export interface SliderLabels {
  /** Accessible name (aria-label) for the range input. Default "Slider". */
  label?: string;
}
const SLIDER_LABELS: Required<SliderLabels> = {
  label: "Slider",
};
export interface SliderProps {
  /** Fill from the midpoint rather than the minimum. */
  centered?: boolean;
  class?: string;
  defaultValue?: number;
  disabled?: boolean;
  /** Inset leading icon for the thick M3E sizes (`m`/`l`/`xl`); two-toned
   * to follow the track (on-primary over active, on-secondary-container
   * over inactive). */
  icon?: VNodeChild;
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
  tooltipChildren?: VNodeChild;
  value?: number;
}

/**
 * M3 Expressive continuous slider: inset track with a 6px gap around the 4dp
 * handle, an on-secondary-container stop indicator on the inactive track and
 * a 44×48 inverse-surface value indicator on touch, hover and keyboard focus. `size` selects the
 * track scale (xs–xl); the thick sizes (m/l/xl) host an optional inset
 * `icon`. Controllable via `value` + `onChange`.
 */
const Slider = defineControl<SliderProps>(
  "Slider",
  () => {
    const readValue = useControlled<number>();
    const readSliderTouch = useSliderTouch();
    return ({
      centered = false,
      class: className,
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
    }) => {
      const l = {
        ...SLIDER_LABELS,
        ...labels,
      };
      const [value, setValue] = readValue(
        valueProp,
        defaultValue ?? (centered ? (min + max) / 2 : min),
      );
      const layout = sliderLayout(
        min,
        max,
        value,
        stops ? (step ?? 1) : undefined,
        centered,
      );
      const [pct] = layout.handles;
      const {active, touchProps} = readSliderTouch();
      const sz = SLIDER_SIZES[size];
      return (
        <div
          class={cn(
            "relative isolate flex items-center",
            axisClass(vertical),
            className,
          )}
          style={lengths({
            blockSize: sz.handle,
          })}>
          <input
            {...touchProps()}
            aria-orientation={vertical ? "vertical" : undefined}
            aria-label={l.label}
            class={cn(
              vertical && "[writing-mode:vertical-lr] [direction:rtl]",
              "peer absolute inset-0 z-10 size-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-not-allowed",
            )}
            disabled={disabled}
            max={max}
            min={min}
            onInput={(event) => {
              const next = Number((event.target as HTMLInputElement).value);
              setValue(next);
              onChange?.(next);
              if (valueProp !== undefined)
                (event.target as HTMLInputElement).value = String(value);
            }}
            step={step}
            type="range"
            value={value}
          />
          <SliderTrack
            size={size}
            disabled={disabled}
            vertical={vertical}
            {...layout}
            icon={!centered && icon}
          />
          {/* handle (4dp wide, height per size, narrowing to 2 pressed) */}
          <span
            aria-hidden="true"
            class={cn(
              "pointer-events-none absolute [inline-size:4px] rounded-full transition-[inline-size] duration-100 ease-emphasized peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary peer-active:[inline-size:2px]",
              centerClass(vertical),
              active && !disabled && "[inline-size:2px]",
              disabled ? "bg-on-surface/38" : "bg-primary",
            )}
            style={lengths({
              insetInlineStart: position(pct),
              blockSize: sz.handle,
            })}
          />
          {/* value indicator: 44dp tall, 48dp min-width, label-large, 12dp
           * above the handle (inverse-surface, SliderTokens) */}
          {showLabel && !disabled ? (
            <span
              aria-hidden="true"
              class={cn(
                "bg-inverse-surface pointer-events-none absolute flex h-11 min-w-12 items-center justify-center rounded-full px-2 text-label-large text-inverse-on-surface transition-opacity",
                active
                  ? "opacity-100"
                  : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100 peer-active:opacity-100",
                centerClass(vertical),
                vertical ? "left-full ml-3" : "bottom-full mb-3",
              )}
              style={lengths({
                insetInlineStart: position(pct),
              })}>
              <span class="relative flex items-center gap-0.5 [writing-mode:horizontal-tb] [direction:ltr]">
                {value}
                {tooltipChildren}
              </span>
            </span>
          ) : null}
        </div>
      );
    };
  },
  "value",
);
export {Slider};
