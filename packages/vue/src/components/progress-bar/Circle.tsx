import {type VNodeChild} from "vue";
import {defineControl, lengths} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {Spinner} from "../../elements/common/_Spinner";
import {circularProgress} from "@material-expressive/core/progress";
export interface CircleLabels {
  /** Accessible name (aria-label). Default "Progress". */
  label?: string;
}
const CIRCLE_LABELS: Required<CircleLabels> = {
  label: "Progress",
};
export interface CircleProps {
  /** Center content (e.g. the percentage). */
  children?: VNodeChild;
  class?: string;
  /** Spinning arc instead of a fixed value. */
  indeterminate?: boolean;
  /** Customizable accessible name. */
  labels?: CircleLabels;
  /** Diameter in px (M3 Expressive baselines: flat 40, wavy 48). */
  size?: number;
  /** Stroke width in px (M3 active indicator: 4). */
  strokeWidth?: number;
  /** 0–100. */
  value?: number;
  /** M3 Expressive: the active indicator ripples around the ring — both the
   * determinate arc and the indeterminate spinner. */
  wavy?: boolean;
}

/**
 * M3 Expressive circular progress indicator: primary arc over a
 * secondary-container track with a 4px gap (determinate, stroke moves in
 * 500ms) or an indeterminate spinner: an SVG arc with round caps that grows
 * ~10°↔270° as it spins (the flat spinner reuses `_Spinner`, 40dp baseline).
 * `wavy` ripples the active indicator (amplitude 1.6, wavelength 15, baseline
 * 48) with the wave traveling one wavelength per second — for the determinate
 * arc and for the indeterminate spinner, which keeps the same spin +
 * grow/shrink dash on the rippled ring.
 */
const Circle = defineControl<CircleProps>("Circle", () => {
  return ({
    children,
    class: className,
    indeterminate,
    labels,
    size: sizeProp,
    strokeWidth = 4,
    value = 0,
    wavy,
  }) => {
    const l = {
      ...CIRCLE_LABELS,
      ...labels,
    };
    const size = sizeProp ?? (wavy ? 48 : 40);
    const {
      clamped,
      sw,
      radius,
      circumference,
      trackLength,
      activeLength,
      trackOffset,
      waveLength,
      waveActiveLength,
      wavePaths,
    } = circularProgress(value, size, strokeWidth, wavy, indeterminate);
    return (
      <span
        aria-label={l.label}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={indeterminate ? undefined : clamped}
        class={cn(
          "relative inline-flex items-center justify-center",
          className,
        )}
        role="progressbar"
        style={lengths({
          height: size,
          width: size,
        })}>
        {indeterminate ? (
          wavePaths ? (
            // Wavy spinner: the rippled ring spins (circular-spin) and the
            // visible arc grows/shrinks (circular-dash, pathLength=100) exactly
            // like the flat spinner, while the wave travels one wavelength per
            // second (SMIL phase morph).
            <svg
              class="circularIndeterminate text-primary"
              fill="none"
              height={size}
              viewBox="0 0 48 48"
              width={size}>
              <path
                d={wavePaths[0]}
                fill="none"
                pathLength={100}
                stroke="currentColor"
                stroke-linecap="round"
                stroke-width={sw}>
                <animate
                  attributeName="d"
                  dur="1000ms"
                  repeatCount="indefinite"
                  values={wavePaths.join(";")}
                />
              </path>
            </svg>
          ) : (
            <Spinner
              class="text-primary"
              size={size}
              stroke-width={strokeWidth}
            />
          )
        ) : (
          <svg
            class="-rotate-90"
            fill="none"
            height={size}
            viewBox="0 0 48 48"
            width={size}>
            {/* track (starts after the active arc + gap) */}
            <circle
              class="circularDeterminate text-secondary-container"
              cx={24}
              cy={24}
              r={radius}
              stroke="currentColor"
              stroke-dasharray={`${trackLength} ${circumference}`}
              stroke-dashoffset={trackOffset}
              stroke-linecap="round"
              stroke-width={sw}
            />
            {/* active indicator (wavy: rippled ring revealed by
             * dash lengths in its own length space) */}
            {wavePaths ? (
              <path
                class="circularDeterminate text-primary"
                d={wavePaths[0]}
                fill="none"
                stroke="currentColor"
                stroke-dasharray={`${waveActiveLength} ${waveLength}`}
                stroke-linecap="round"
                stroke-width={sw}>
                <animate
                  attributeName="d"
                  dur="1000ms"
                  repeatCount="indefinite"
                  values={wavePaths.join(";")}
                />
              </path>
            ) : (
              <circle
                class="circularDeterminate text-primary"
                cx={24}
                cy={24}
                r={radius}
                stroke="currentColor"
                stroke-dasharray={`${activeLength} ${circumference}`}
                stroke-linecap="round"
                stroke-width={sw}
              />
            )}
          </svg>
        )}
        {children ? (
          <span class="absolute inset-0 flex items-center justify-center text-label-medium text-on-surface">
            {children}
          </span>
        ) : null}
      </span>
    );
  };
});
export {Circle};
