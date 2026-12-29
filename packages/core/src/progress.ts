import {outlineLength, sampleProfile, toPath} from "./shapes";

const clampProgress = (value: number) => Math.min(100, Math.max(0, value));
const WAVELENGTH = 40;
const waveHeight = (thickness: number) => thickness + 6;

export function linearProgress(value: number, thickness: number, wavy = false) {
  const clamped = clampProgress(value);
  return {
    clamped,
    height: wavy ? waveHeight(thickness) : thickness,
    gap: clamped > 0 ? 4 : 0,
    remaining: 100 - clamped,
    stopInset: thickness > 4 ? 2 : 0,
  };
}

export function linearWave(width: number, thickness: number) {
  const height = waveHeight(thickness);
  // Include a spare cycle so the segment can move a full wavelength.
  const cycles = Math.ceil(width / WAVELENGTH) + 1;
  return {
    height,
    d: `M0 ${height / 2}` + "q10 -6 20 0q10 6 20 0".repeat(cycles),
    pathLength: cycles * WAVELENGTH,
  };
}

/* Wavy ring (M3 Expressive circular tokens): amplitude 1.6dp, wavelength
 * 15dp, baseline size 48. The wave travels one wavelength per second
 * (waveSpeed = wavelength, like Compose) via SMIL phase morphing: the
 * sine argument must run a FULL 2π for the pattern to shift exactly one
 * wavelength and loop seamlessly. 16 phase steps keep the interpolation
 * amplitude dip under 2%. */
const WAVE_AMPLITUDE = 1.6;
const WAVE_LENGTH = 15;
const WAVE_SAMPLES = 144;
const WAVE_PHASES = 16;

export function circularProgress(
  value: number,
  size: number,
  strokeWidth: number,
  wavy = false,
  indeterminate = false,
) {
  const clamped = clampProgress(value);
  const sw = strokeWidth * (48 / size);
  // Compose flattens the determinate wave outside 10–95% progress (the
  // indicatorAmplitude lambda); its 500ms amplitude tweens apply to a
  // continuously animated progress, so a redraw approximates them here. The
  // indeterminate spinner has no value, so its wave stays at full amplitude.
  const isWavy =
    Boolean(wavy) && !indeterminate && clamped > 10 && clamped < 95;
  const indetWavy = Boolean(wavy) && Boolean(indeterminate);
  const useWave = isWavy || indetWavy;
  // Wave metrics keep their physical px size like the stroke does.
  const amplitude = useWave ? WAVE_AMPLITUDE * (48 / size) : 0;
  const radius = 24 - sw / 2 - amplitude;
  const circumference = 2 * Math.PI * radius;
  const activeLength = (circumference * clamped) / 100;
  // M3 Expressive: 4px gap on each side of the active indicator.
  const gap = Math.min(4 * (48 / size), circumference / 8);
  const partial = clamped > 0 && clamped < 100;
  const trackLength = Math.max(
    circumference - activeLength - (partial ? gap * 2 : 0),
    0,
  );

  // Wavy active arc: a closed rippled ring revealed by dash lengths in
  // its own (longer) length space; the phase morph makes it travel.
  const waves = Math.round(circumference / (WAVE_LENGTH * (48 / size)));
  const wavePhases = useWave
    ? Array.from({length: WAVE_PHASES + 1}, (_, i) => {
        const phase = 2 * Math.PI * (i / WAVE_PHASES);
        return sampleProfile(
          (theta) => radius + amplitude * Math.sin(waves * theta - phase),
          WAVE_SAMPLES,
          24,
        );
      })
    : null;
  const waveLength = wavePhases ? outlineLength(wavePhases[0]) : 0;

  return {
    clamped,
    sw,
    radius,
    circumference,
    trackLength,
    activeLength,
    trackOffset: -(activeLength + (partial ? gap : 0)),
    waveLength,
    waveActiveLength: (waveLength * clamped) / 100,
    wavePaths: wavePhases?.map((points) => toPath(points)) ?? null,
  };
}
