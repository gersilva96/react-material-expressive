type Field = "hour" | "minute";
type HourCycle = 12 | 24;

const HOURS_12 = Array.from({length: 12}, (_, i) => i + 1);
const HOURS_24 = Array.from({length: 24}, (_, i) => i);
const MINUTES = Array.from({length: 60}, (_, i) => i);
const MINUTE_MARKS = MINUTES.filter((n) => n % 5 === 0);

export function timeValues(field: Field, cycle: HourCycle): readonly number[] {
  return field === "minute" ? MINUTES : cycle === 12 ? HOURS_12 : HOURS_24;
}

export const formatTimePart = (n: number) => String(n).padStart(2, "0");

export function displayHour(hours: number, cycle: HourCycle) {
  return {hour: cycle === 24 ? hours : hours % 12 || 12, pm: hours >= 12};
}

export function hourOfDay(hour: number, cycle: HourCycle, pm: boolean) {
  return cycle === 24 ? hour : (hour % 12) + (pm ? 12 : 0);
}

export const DIAL = 256;
export const CENTER = DIAL / 2;
const RADIUS = 101;
const INNER_RADIUS = 60;

function point(angle: number, inner: boolean) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const radius = inner ? INNER_RADIUS : RADIUS;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

/** Coordinates are relative to the dial's square view box. */
export function clockDial(field: Field, hourCycle: HourCycle) {
  const hours = field === "hour";
  const twoRings = hours && hourCycle === 24;
  const min = hours && !twoRings ? 1 : 0;
  const count = hours ? hourCycle : 60;
  const angle = (n: number) => (hours ? (n % 12) * 30 : n * 6);
  const position = (n: number) => point(angle(n), twoRings && n >= 12);
  function at(left: number, top: number) {
    const x = left - CENTER,
      y = top - CENTER;
    const degrees = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
    if (!hours) return Math.round(degrees / 6) % 60;
    const hour = Math.round(degrees / 30) % 12;
    const inner = Math.hypot(x, y) < (INNER_RADIUS + RADIUS) / 2;
    return twoRings ? hour + (inner ? 12 : 0) : hour || 12;
  }
  return {
    min,
    max: min + count - 1,
    position,
    at,
    marks: hours ? timeValues(field, hourCycle) : MINUTE_MARKS,
    step: (value: number, delta: 1 | -1) =>
      min + ((value - min + delta + count) % count),
  };
}
