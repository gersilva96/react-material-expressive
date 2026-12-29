import {ReactNode} from "react";
import {cn} from "../../utils/helpers";
import {Spinner} from "../../elements/common/_Spinner";
import {circularProgress} from "@material-expressive/core/progress";

export interface CircleLabels {
  /** Accessible name (aria-label). Default "Progress". */
  label?: string;
}

const CIRCLE_LABELS: Required<CircleLabels> = {label: "Progress"};

export interface CircleProps {
  /** Center content (e.g. the percentage). */
  children?: ReactNode;
  className?: string;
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
function Circle({
  children,
  className,
  indeterminate,
  labels,
  size: sizeProp,
  strokeWidth = 4,
  value = 0,
  wavy,
}: CircleProps) {
  const l = {...CIRCLE_LABELS, ...labels};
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
      className={cn(
        "relative inline-flex items-center justify-center",
        className,
      )}
      role="progressbar"
      style={{height: size, width: size}}>
      {indeterminate ? (
        wavePaths ? (
          // Wavy spinner: the rippled ring spins (circular-spin) and the
          // visible arc grows/shrinks (circular-dash, pathLength=100) exactly
          // like the flat spinner, while the wave travels one wavelength per
          // second (SMIL phase morph).
          <svg
            className="circularIndeterminate text-primary"
            fill="none"
            height={size}
            viewBox="0 0 48 48"
            width={size}>
            <path
              d={wavePaths[0]}
              fill="none"
              pathLength={100}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth={sw}>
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
            className="text-primary"
            size={size}
            strokeWidth={strokeWidth}
          />
        )
      ) : (
        <svg
          className="-rotate-90"
          fill="none"
          height={size}
          viewBox="0 0 48 48"
          width={size}>
          {/* track (starts after the active arc + gap) */}
          <circle
            className="circularDeterminate text-secondary-container"
            cx={24}
            cy={24}
            r={radius}
            stroke="currentColor"
            strokeDasharray={`${trackLength} ${circumference}`}
            strokeDashoffset={trackOffset}
            strokeLinecap="round"
            strokeWidth={sw}
          />
          {/* active indicator (wavy: rippled ring revealed by
           * dash lengths in its own length space) */}
          {wavePaths ? (
            <path
              className="circularDeterminate text-primary"
              d={wavePaths[0]}
              fill="none"
              stroke="currentColor"
              strokeDasharray={`${waveActiveLength} ${waveLength}`}
              strokeLinecap="round"
              strokeWidth={sw}>
              <animate
                attributeName="d"
                dur="1000ms"
                repeatCount="indefinite"
                values={wavePaths.join(";")}
              />
            </path>
          ) : (
            <circle
              className="circularDeterminate text-primary"
              cx={24}
              cy={24}
              r={radius}
              stroke="currentColor"
              strokeDasharray={`${activeLength} ${circumference}`}
              strokeLinecap="round"
              strokeWidth={sw}
            />
          )}
        </svg>
      )}
      {children ? (
        <span className="absolute inset-0 flex items-center justify-center text-label-medium text-on-surface">
          {children}
        </span>
      ) : null}
    </span>
  );
}

export {Circle};
