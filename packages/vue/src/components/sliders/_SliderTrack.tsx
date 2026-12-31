import {type VNodeChild} from "vue";
import {defineControl, lengths} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {
  SLIDER_SIZES,
  SliderSize,
  handleOffset,
  sliderSegment,
  sliderStops,
} from "@material-expressive/core/sliders";

// Keep the 4dp handle inside the outer edge at 0% and 100%.
export const position = (pct: number) =>
  `calc(${pct}% + ${handleOffset(pct)}px)`;
export const axisClass = (vertical: boolean) =>
  vertical ? "h-64 [writing-mode:vertical-lr] [direction:rtl]" : "w-full";
export const centerClass = (vertical: boolean) =>
  vertical ? "translate-y-1/2" : "-translate-x-1/2 rtl:translate-x-1/2";
interface SliderTrackProps {
  disabled?: boolean;
  icon?: VNodeChild;
  size: SliderSize;
  vertical: boolean;
  /** Start/end of the active interval in percentages. */
  start: number;
  end: number;
  /** Handle at each end of a range, or a single handle. */
  handles: number[];
  /** Step as a percentage of the whole track. */
  stopStep?: number;
}
export const SliderTrack = defineControl<SliderTrackProps>(
  "SliderTrack",
  () => {
    return ({
      disabled,
      icon,
      size,
      vertical,
      start,
      end,
      handles,
      stopStep,
    }) => {
      const {track, corner, icon: iconSize} = SLIDER_SIZES[size];
      const outer = `var(--md-sys-shape-corner-${corner})`;
      const hasIcon = Boolean(icon && iconSize);
      const insetIcon = (active: boolean) =>
        hasIcon && (
          <span
            aria-hidden="true"
            class={cn(
              "pointer-events-none absolute flex items-center justify-center leading-none",
              vertical
                ? "bottom-2.5 left-1/2 -translate-x-1/2 [writing-mode:horizontal-tb]"
                : "start-2.5 top-1/2 -translate-y-1/2",
              iconSize,
              disabled
                ? "text-on-surface/38"
                : active
                  ? "text-on-primary"
                  : "text-on-secondary-container",
            )}>
            {icon}
          </span>
        );
      // Use opposing insets so even a collapsed interval never gets a negative
      // width. Handles leave a 6dp gap on each side of their 4dp body.
      const segment = (from: number, to: number, active: boolean) => {
        const bounds = sliderSegment(from, to, handles);
        if (!bounds) return null;
        const {first, last, leadingGap, trailingGap} = bounds;
        return (
          <div
            aria-hidden="true"
            class={cn(
              "pointer-events-none absolute overflow-hidden",
              active
                ? disabled
                  ? "bg-on-surface/38"
                  : "bg-primary"
                : disabled
                  ? "bg-on-surface/12"
                  : "bg-secondary-container",
            )}
            style={lengths({
              blockSize: track,
              insetInlineStart: first
                ? 0
                : `calc(${position(from)} + ${leadingGap}px)`,
              insetInlineEnd: last
                ? 0
                : `calc(${position(100 - to)} + ${trailingGap}px)`,
              borderStartStartRadius: first ? outer : 2,
              borderEndStartRadius: first ? outer : 2,
              borderStartEndRadius: last ? outer : 2,
              borderEndEndRadius: last ? outer : 2,
            })}>
            {active && insetIcon(true)}
          </div>
        );
      };
      const stop = ({pct, active}: {pct: number; active: boolean}) => {
        return (
          <span
            key={pct}
            aria-hidden="true"
            data-stop={pct > 0 && pct < 100 ? pct : undefined}
            class={cn(
              "pointer-events-none absolute size-1 rounded-full",
              disabled
                ? "bg-on-surface/38"
                : active
                  ? "bg-on-primary"
                  : "bg-on-secondary-container",
            )}
            style={lengths(
              pct === 0
                ? {
                    insetInlineStart: 6,
                  }
                : pct === 100
                  ? {
                      insetInlineEnd: 6,
                    }
                  : {
                      insetInlineStart: `calc(${position(pct)} - 2px)`,
                    },
            )}
          />
        );
      };
      return (
        <>
          {segment(0, start, false)}
          {segment(end, 100, false)}
          {insetIcon(false)}
          {segment(start, end, true)}
          {sliderStops(start, end, handles, stopStep, hasIcon).map(stop)}
        </>
      );
    };
  },
);
