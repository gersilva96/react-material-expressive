import {ReactNode} from "react";
import {cn} from "../../utils/helpers";
import {SLIDER_SIZES, SliderSize} from "@material-expressive/core/sliders";

// Keep the 4dp handle inside the outer edge at 0% and 100%.
export const position = (pct: number) => `calc(${pct}% + ${2 - pct * 0.04}px)`;
export const axisClass = (vertical: boolean) =>
  vertical ? "h-64 [writing-mode:vertical-lr] [direction:rtl]" : "w-full";
export const centerClass = (vertical: boolean) =>
  vertical ? "translate-y-1/2" : "-translate-x-1/2 rtl:translate-x-1/2";

interface SliderTrackProps {
  disabled?: boolean;
  icon?: ReactNode;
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

export function SliderTrack({
  disabled,
  icon,
  size,
  vertical,
  start,
  end,
  handles,
  stopStep,
}: SliderTrackProps) {
  const {track, corner, icon: iconSize} = SLIDER_SIZES[size];
  const outer = `var(--md-sys-shape-corner-${corner})`;
  const hasIcon = Boolean(icon && iconSize);
  const insetIcon = (active: boolean) =>
    hasIcon && (
      <span
        aria-hidden
        className={cn(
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
    if (from >= to) return null;
    const leadingHandle = handles.includes(from);
    const trailingHandle = handles.includes(to);
    const first = from === 0 && !leadingHandle;
    const last = to === 100 && !trailingHandle;
    return (
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute overflow-hidden",
          active
            ? disabled
              ? "bg-on-surface/38"
              : "bg-primary"
            : disabled
              ? "bg-on-surface/12"
              : "bg-secondary-container",
        )}
        style={{
          blockSize: track,
          insetInlineStart: first
            ? 0
            : `calc(${position(from)} + ${leadingHandle ? 8 : 0}px)`,
          insetInlineEnd: last
            ? 0
            : `calc(${position(100 - to)} + ${trailingHandle ? 8 : 0}px)`,
          borderStartStartRadius: first ? outer : 2,
          borderEndStartRadius: first ? outer : 2,
          borderStartEndRadius: last ? outer : 2,
          borderEndEndRadius: last ? outer : 2,
        }}>
        {active && insetIcon(true)}
      </div>
    );
  };
  // Fractional steps are supported. Suppress dense intermediate marks
  // rather than allocating an unbounded number for tiny step values.
  const count =
    stopStep && stopStep > 0 ? Math.ceil(100 / stopStep - 1e-9) - 1 : 0;
  const stop = (pct: number) => {
    if (handles.some((h) => Math.abs(h - pct) < 1e-7)) return null;
    const active = pct >= start && pct <= end;
    return (
      <span
        key={pct}
        aria-hidden
        data-stop={pct > 0 && pct < 100 ? pct : undefined}
        className={cn(
          "pointer-events-none absolute size-1 rounded-full",
          disabled
            ? "bg-on-surface/38"
            : active
              ? "bg-on-primary"
              : "bg-on-secondary-container",
        )}
        style={
          pct === 0
            ? {insetInlineStart: 6}
            : pct === 100
              ? {insetInlineEnd: 6}
              : {insetInlineStart: `calc(${position(pct)} - 2px)`}
        }
      />
    );
  };
  return (
    <>
      {segment(0, start, false)}
      {segment(end, 100, false)}
      {insetIcon(false)}
      {segment(start, end, true)}
      {(start > 0 || stopStep) && !hasIcon ? stop(0) : null}
      {count > 0 &&
        count <= 200 &&
        Array.from({length: count}, (_, i) => stop((i + 1) * stopStep!))}
      {stop(100)}
    </>
  );
}
