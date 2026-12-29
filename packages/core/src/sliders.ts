// md.comp.slider.{xsmall…xlarge}. Logical dimensions keep the same geometry
// for horizontal LTR, horizontal RTL and bottom-to-top vertical sliders.
export type SliderSize = "xs" | "s" | "m" | "l" | "xl";

export const SLIDER_SIZES = {
  xs: {track: 16, handle: 44, corner: "small", icon: ""},
  s: {track: 24, handle: 44, corner: "small", icon: ""},
  m: {track: 40, handle: 52, corner: "medium", icon: "size-6"},
  l: {track: 56, handle: 68, corner: "large", icon: "size-6"},
  xl: {track: 96, handle: 108, corner: "extra-large", icon: "size-8"},
} as const;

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

interface RangeValue {
  min: number;
  max: number;
}

export function moveHandle(
  value: RangeValue,
  edge: keyof RangeValue,
  requested: number,
  step = 1,
  origin = 0,
): RangeValue {
  return edge === "min"
    ? {...value, min: Math.min(requested, stepFrom(value.max, -step, origin))}
    : {...value, max: Math.max(requested, stepFrom(value.min, step, origin))};
}

/** Logical positions, independent of vertical or right-to-left rendering. */
export function sliderLayout(
  min: number,
  max: number,
  value: number | RangeValue,
  step?: number,
  centered = false,
) {
  const range = max - min;
  const percent = (n: number) => (range > 0 ? ((n - min) / range) * 100 : 0);
  const stopStep =
    step !== undefined && range > 0 ? (step / range) * 100 : undefined;
  if (typeof value === "number") {
    const position = percent(value);
    const origin = centered ? 50 : 0;
    return {
      start: Math.min(origin, position),
      end: Math.max(origin, position),
      handles: [position],
      stopStep,
    };
  }
  const start = percent(value.min),
    end = percent(value.max);
  return {
    start,
    end,
    handles: [start, end],
    midpoint: (start + end) / 2,
    stopStep,
  };
}

// Keep the full 4dp handle inside the outer edge.
export const handleOffset = (pct: number) => 2 - pct * 0.04;

export function sliderSegment(
  from: number,
  to: number,
  handles: readonly number[],
) {
  if (from >= to) return null;
  const leading = handles.includes(from),
    trailing = handles.includes(to);
  // A 6dp gap plus half of the handle.
  return {
    first: from === 0 && !leading,
    last: to === 100 && !trailing,
    leadingGap: leading ? 8 : 0,
    trailingGap: trailing ? 8 : 0,
  };
}

export function sliderStops(
  start: number,
  end: number,
  handles: readonly number[],
  stopStep: number | undefined,
  hasIcon: boolean,
) {
  const stops: {pct: number; active: boolean}[] = [];
  const add = (pct: number) => {
    if (handles.some((h) => Math.abs(h - pct) < 1e-7)) return;
    stops.push({pct, active: pct >= start && pct <= end});
  };
  if ((start > 0 || stopStep) && !hasIcon) add(0);
  // Do not allocate unbounded intermediate marks for tiny step values.
  if (stopStep && stopStep > 0) {
    const count = Math.ceil(100 / stopStep - 1e-9) - 1;
    if (count <= 200) for (let i = 1; i <= count; i++) add(i * stopStep);
  }
  add(100);
  return stops;
}
