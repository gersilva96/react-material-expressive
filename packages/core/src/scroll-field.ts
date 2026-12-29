export const WHEEL_ROW = 64;
const BUFFER_ROWS = 60;

/** Buffer complete turns so physical row modulo count always identifies a value. */
export function wheelLayout(count: number, index: number, loop = false) {
  const offset = loop && count > 1 ? Math.ceil(BUFFER_ROWS / count) * count : 0;
  return {offset, center: offset + index, rows: count + 2 * offset};
}

/** Finite fields ignore steps outside the list. */
export function wheelIndex(row: number, count: number, loop = false) {
  if (!count) return -1;
  if (loop) return ((row % count) + count) % count;
  return row >= 0 && row < count ? row : -1;
}

/** Only move back to the center copy when a long gesture exhausts the buffer. */
export function wheelMotion(
  scrollTop: number,
  previous: number,
  count: number,
  offset: number,
) {
  const last = Math.max(0, count + 2 * offset - 1);
  const raw = Math.max(0, Math.min(scrollTop / WHEEL_ROW, last));
  const recenter = offset > 0 && (raw === 0 || raw === last);
  const position = recenter ? offset + (raw % count) : raw;
  const nearest = Math.round(position);
  const changedIndex =
    count && nearest !== Math.round(previous) ? nearest % count : null;
  return {position, recenter, changedIndex};
}

// Interpolate between the 57px and 45px type scales on adjacent rows.
export const wheelScale = (distance: number) => 1 - (12 / 57) * distance;

export function matchField<T extends number | string>(
  values: readonly T[],
  text: string,
  digits?: number,
) {
  if (typeof values[0] === "number") {
    const valid = digits
      ? /^\d+$/.test(text) && text.length <= digits
      : /^-?\d+(?:\.\d+)?$/.test(text);
    if (!valid) return undefined;
    const value = Number(text);
    return values.find((option) => option === value);
  }
  const key = text.toLowerCase();
  return values.find((option) => String(option).toLowerCase() === key);
}

export function completeField(
  values: readonly (number | string)[],
  text: string,
) {
  if (typeof values[0] !== "string" || text.length !== 1) return text;
  const initial = text.toLowerCase();
  return String(
    values.find((v) => String(v).toLowerCase().startsWith(initial)) ?? text,
  );
}
