import {CSSProperties, useRef, useState} from "react";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {cn} from "../../utils/helpers";

export interface ProgressLabels {
  /** Accessible name (aria-label). Default "Progress". */
  label?: string;
}

const PROGRESS_LABELS: Required<ProgressLabels> = {label: "Progress"};

export interface ProgressProps {
  className?: string;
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

const WAVELENGTH = 40;

/** One SVG dash per moving segment. Clipping a longer stroke cuts through
 * the wave and discards its round caps. Resize only the underlying geometry
 * here. CSS advances the wave and both ends without rendering per frame. */
function LinearWave({
  thickness,
  value,
  indeterminate,
}: {
  thickness: number;
  value: number;
  indeterminate?: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  // The viewBox scales this initial width until the first client measurement.
  const [width, setWidth] = useState(320);
  useIsomorphicLayoutEffect(() => {
    const surface = svg.current;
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

  const height = thickness + 6;
  // An extra cycle lets the wave translate left by a whole wavelength.
  // pathLength normalizes arc distance to horizontal units per cycle.
  const cycles = Math.ceil(width / WAVELENGTH) + 1;
  const path = {
    d: `M0 ${height / 2}` + "q10 -6 20 0q10 6 20 0".repeat(cycles),
    pathLength: cycles * WAVELENGTH,
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeWidth: thickness,
  };

  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute inset-0 text-primary"
      fill="none"
      height={height}
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={
        {
          "--md-wave-width": width,
          "--md-wave-thickness": thickness,
        } as CSSProperties
      }>
      {indeterminate ? (
        <>
          <path {...path} className="waveSeg waveSegPrimary" />
          <path {...path} className="waveSeg waveSegSecondary" />
        </>
      ) : (
        <path
          {...path}
          className="waveSeg waveDeterminate"
          style={{"--md-wave-end": value / 100} as CSSProperties}
        />
      )}
    </svg>
  );
}

/** M3 Expressive progress. The flat and wavy indicators use the same
 * 250ms determinate transition and 2s indeterminate two-bar timing. */
function Progress({
  className,
  indeterminate,
  labels,
  thickness = 4,
  value = 0,
  wavy,
}: ProgressProps) {
  const l = {...PROGRESS_LABELS, ...labels};
  const clamped = Math.min(100, Math.max(0, value));
  const height = wavy ? thickness + 6 : thickness;

  return (
    <div
      aria-label={l.label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={indeterminate ? undefined : clamped}
      className={cn("relative w-full", className)}
      role="progressbar"
      style={{height}}>
      {indeterminate ? (
        wavy ? (
          <>
            <div
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-secondary-container"
              style={{height: thickness}}
            />
            <LinearWave thickness={thickness} value={clamped} indeterminate />
          </>
        ) : (
          // @material/web two-bar: a primary + a secondary bar translate and
          // scale across the secondary-container track.
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="absolute inset-0 bg-secondary-container" />
            <div className="absolute inset-0 overflow-hidden">
              <div className="linearBar linearPrimaryBar rounded-full text-primary">
                <div className="linearBarInner" />
              </div>
              <div className="linearBar linearSecondaryBar rounded-full text-primary">
                <div className="linearBarInner" />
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
              className="linearDeterminate absolute inset-y-0 left-0 rounded-full bg-primary"
              style={{width: `${clamped}%`}}
            />
          )}
          {/* track (4px gap from the active indicator) */}
          <div
            className={cn(
              "linearDeterminate absolute right-0 rounded-full bg-secondary-container",
              wavy ? "top-1/2 -translate-y-1/2" : "inset-y-0",
            )}
            style={{
              height: wavy ? thickness : undefined,
              width: `max(calc(${100 - clamped}% - ${clamped > 0 ? 4 : 0}px), 0px)`,
            }}
          />
          {/* stop indicator (always 4; thick variants inset it
           * by the 2px trailing space of the spec sample) */}
          <span
            className="absolute top-1/2 size-1 -translate-y-1/2 rounded-full bg-primary"
            style={{right: thickness > 4 ? 2 : 0}}
          />
        </>
      )}
    </div>
  );
}

export {Progress};
