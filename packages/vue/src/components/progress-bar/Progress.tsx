import {shallowRef, type CSSProperties} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
import {linearProgress, linearWave} from "@material-expressive/core/progress";
import {cn} from "../../utils/helpers";
export interface ProgressLabels {
  /** Accessible name (aria-label). Default "Progress". */
  label?: string;
}
const PROGRESS_LABELS: Required<ProgressLabels> = {
  label: "Progress",
};
export interface ProgressProps {
  class?: string;
  /** Looping animation instead of a fixed value. */
  indeterminate?: boolean;
  /** Customizable accessible name. */
  labels?: ProgressLabels;
  /** Track/indicator thickness in px (spec: default 4, configurable —
   * the thick sample is 8). The stop indicator stays 4. */
  thickness?: number;
  /** 0–100. */
  value?: number;
  /** M3 Expressive: the active indicator ripples as a sine wave. */
  wavy?: boolean;
}

/** One SVG dash per moving segment. Clipping a longer stroke cuts through
 * the wave and discards its round caps. Resize only the underlying geometry
 * here. CSS advances the wave and both ends without rendering per frame. */
const LinearWave = defineControl<{
  thickness: number;
  value: number;
  indeterminate?: boolean;
}>("LinearWave", () => {
  const svg = shallowRef<SVGSVGElement | null>(null);
  const readWidth = useDraft<number>();
  const syncProgress = useAfterPatch();
  return ({thickness, value, indeterminate}) => {
    // The viewBox scales this initial width until the first client measurement.
    const [width, setWidth] = readWidth(320);
    syncProgress(() => {
      const surface = svg.value;
      if (!surface) return;
      const measure = () => {
        if (surface.clientWidth) setWidth(surface.clientWidth);
      };
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(surface);
      return () => observer.disconnect();
    }, []);
    const {height, d, pathLength} = linearWave(width, thickness);
    const path = {
      d,
      pathLength,
      stroke: "currentColor",
      "stroke-linecap": "round" as const,
      "stroke-width": thickness,
    };
    return (
      <svg
        ref={svg}
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 text-primary"
        fill="none"
        height={height}
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={lengths({
          "--md-wave-width": width,
          "--md-wave-thickness": thickness,
        } as CSSProperties)}>
        {indeterminate ? (
          <>
            <path {...path} class="waveSeg waveSegPrimary" />
            <path {...path} class="waveSeg waveSegSecondary" />
          </>
        ) : (
          <path
            {...path}
            class="waveSeg waveDeterminate"
            style={lengths({
              "--md-wave-end": value / 100,
            } as CSSProperties)}
          />
        )}
      </svg>
    );
  };
});

/** M3 Expressive progress. The flat and wavy indicators use the same
 * 250ms determinate transition and 2s indeterminate two-bar timing. */
const Progress = defineControl<ProgressProps>("Progress", () => {
  return ({
    class: className,
    indeterminate,
    labels,
    thickness = 4,
    value = 0,
    wavy,
  }) => {
    const l = {
      ...PROGRESS_LABELS,
      ...labels,
    };
    const {clamped, height, gap, remaining, stopInset} = linearProgress(
      value,
      thickness,
      wavy,
    );
    return (
      <div
        aria-label={l.label}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={indeterminate ? undefined : clamped}
        class={cn("relative w-full", className)}
        role="progressbar"
        style={lengths({
          height,
        })}>
        {indeterminate ? (
          wavy ? (
            <>
              <div
                class="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-secondary-container"
                style={lengths({
                  height: thickness,
                })}
              />
              <LinearWave thickness={thickness} value={clamped} indeterminate />
            </>
          ) : (
            // @material/web two-bar: a primary + a secondary bar translate and
            // scale across the secondary-container track.
            <div class="absolute inset-0 overflow-hidden rounded-full">
              <div class="absolute inset-0 bg-secondary-container" />
              <div class="absolute inset-0 overflow-hidden">
                <div class="linearBar linearPrimaryBar rounded-full text-primary">
                  <div class="linearBarInner" />
                </div>
                <div class="linearBar linearSecondaryBar rounded-full text-primary">
                  <div class="linearBarInner" />
                </div>
              </div>
            </div>
          )
        ) : (
          <>
            {/* active indicator */}
            {wavy ? (
              <LinearWave thickness={thickness} value={clamped} />
            ) : (
              <div
                class="linearDeterminate absolute inset-y-0 left-0 rounded-full bg-primary"
                style={lengths({
                  width: `${clamped}%`,
                })}
              />
            )}
            {/* track (4px gap from the active indicator) */}
            <div
              class={cn(
                "linearDeterminate absolute right-0 rounded-full bg-secondary-container",
                wavy ? "top-1/2 -translate-y-1/2" : "inset-y-0",
              )}
              style={lengths({
                height: wavy ? thickness : undefined,
                width: `max(calc(${remaining}% - ${gap}px), 0px)`,
              })}
            />
            {/* stop indicator (always 4; thick variants inset it
             * by the 2px trailing space of the spec sample) */}
            <span
              class="absolute top-1/2 size-1 -translate-y-1/2 rounded-full bg-primary"
              style={lengths({
                right: stopInset,
              })}
            />
          </>
        )}
      </div>
    );
  };
});
export {Progress};
