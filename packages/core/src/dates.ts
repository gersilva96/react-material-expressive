// Internal date helpers for the date pickers. Native Date only (no deps),
// matching the library's zero-runtime-dependency policy. Not exported from
// the public barrel.

export const DAYS_IN_WEEK = 7;
export const CALENDAR_ROWS = 6;

/** Midnight of the given date (drops the time component). */
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isSameDay(a: Date | null, b: Date | null): boolean {
  return (
    a != null &&
    b != null &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** The first day of the month `n` months from `d`. */
export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * The current month laid out as 6 weeks × 7 days. Cells before the 1st and
 * after the last day of the month are `null` (M3 shows only the active
 * month's days). `weekStartsOn`: 0 = Sunday … 6 = Saturday.
 */
export function buildMonthMatrix(
  year: number,
  month: number,
  weekStartsOn: number,
): (Date | null)[] {
  const total = daysInMonth(year, month);
  const firstWeekday = new Date(year, month, 1).getDay();
  const lead = (firstWeekday - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const cells: (Date | null)[] = [];
  for (let i = 0; i < DAYS_IN_WEEK * CALENDAR_ROWS; i++) {
    const day = i - lead + 1;
    cells.push(day >= 1 && day <= total ? new Date(year, month, day) : null);
  }
  return cells;
}

export function clampDate(d: Date, min?: Date | null, max?: Date | null): Date {
  if (min && d < startOfDay(min)) return startOfDay(min);
  if (max && d > startOfDay(max)) return startOfDay(max);
  return d;
}

export function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

export function isWithin(
  d: Date,
  start: Date | null,
  end: Date | null,
): boolean {
  if (!start || !end) return false;
  const t = startOfDay(d).getTime();
  return t > startOfDay(start).getTime() && t < startOfDay(end).getTime();
}

/** Narrow weekday labels (e.g. S M T W T F S) rotated to `weekStartsOn`. */
export function weekdayLabels(weekStartsOn: number, locale?: string): string[] {
  const fmt = new Intl.DateTimeFormat(locale, {weekday: "narrow"});
  // 2023-01-01 is a Sunday — a stable anchor for weekday 0..6.
  return Array.from({length: DAYS_IN_WEEK}, (_, i) =>
    fmt.format(new Date(2023, 0, 1 + ((weekStartsOn + i) % DAYS_IN_WEEK))),
  );
}

export function formatMonthYear(d: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Header headline, e.g. "Sat, Aug 17". */
export function formatHeadline(d: Date | null, locale?: string): string {
  if (!d) return "";
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(d);
}

/** Compact date for the input/text field, e.g. "08/17/2024". */
export function formatShort(d: Date | null, locale?: string): string {
  if (!d) return "";
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    numberingSystem: "latn",
  }).format(d);
}

// Use the same Gregorian day/month/year order for display, hint and parsing.
// Explicit construction avoids UTC date-only shifts and Date.parse ambiguity.
function dateOrder(locale?: string) {
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    numberingSystem: "latn",
  })
    .formatToParts(new Date(2026, 10, 22))
    .map((p) => p.type)
    .filter((p) => p === "day" || p === "month" || p === "year");
}

export function dateHint(locale?: string) {
  const parts = {day: "DD", month: "MM", year: "YYYY"};
  return dateOrder(locale)
    .map((part) => parts[part])
    .join("/");
}

/** Null clears the field. Undefined indicates malformed or unavailable dates. */
export function parseDate(
  text: string,
  locale?: string,
  min?: Date | null,
  max?: Date | null,
): Date | null | undefined {
  const raw = text.trim();
  if (!raw) return null;
  if (!/^\d{1,4}[-/.\s]+\d{1,2}[-/.\s]+\d{1,4}$/.test(raw)) return;
  const parts = raw.split(/[-/.\s]+/);
  const order =
    parts[0].length === 4 ? ["year", "month", "day"] : dateOrder(locale);
  const year = Number(parts[order.indexOf("year")]),
    month = Number(parts[order.indexOf("month")]),
    day = Number(parts[order.indexOf("day")]);
  if (year < 1000) return;
  const date = new Date(year, month - 1, day);
  if (
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    (min && isBefore(date, min)) ||
    (max && isBefore(max, date))
  )
    return;
  return date;
}

export type CalendarView = "day" | "month" | "year";
export const MONTH_BUFFER = 3;
const yearPageStart = (year: number) => Math.floor(year / 24) * 24;
export const calendarColumns = (view: CalendarView) =>
  view === "day" ? DAYS_IN_WEEK : 3;

export function shiftMonth(date: Date, count: number) {
  const next = addMonths(date, count);
  next.setDate(
    Math.min(date.getDate(), daysInMonth(next.getFullYear(), next.getMonth())),
  );
  return next;
}

export function monthWindow(
  active: Date,
  min?: Date | null,
  max?: Date | null,
) {
  const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();
  const currentMonth = monthIndex(active);
  const first = Math.max(
    currentMonth - MONTH_BUFFER,
    min ? monthIndex(min) : -Infinity,
  );
  const last = Math.min(
    currentMonth + MONTH_BUFFER,
    max ? monthIndex(max) : Infinity,
  );
  return {first, currentMonth, last};
}

export function monthGrids(first: number, last: number, weekStartsOn: number) {
  return Array.from({length: Math.max(0, last - first + 1)}, (_, i) => {
    const date = new Date(Math.floor((first + i) / 12), (first + i) % 12, 1);
    return {
      date,
      cells: buildMonthMatrix(
        date.getFullYear(),
        date.getMonth(),
        weekStartsOn,
      ),
    };
  });
}

export function calendarCells(
  view: CalendarView,
  year: number,
  month: number,
  weekStartsOn: number,
) {
  if (view === "day") return buildMonthMatrix(year, month, weekStartsOn);
  const firstYear = yearPageStart(year);
  return Array.from({length: view === "month" ? 12 : 24}, (_, i) =>
    view === "month" ? new Date(year, i, 1) : new Date(firstYear + i, month, 1),
  );
}

/** Unrecognized keys leave the adapter's normal keyboard handling intact. */
export function moveCalendar(
  active: Date,
  view: CalendarView,
  key: string,
  shift = false,
  rtl = false,
): Date | null {
  const days = view === "day",
    months = view === "month";
  const year = active.getFullYear(),
    month = active.getMonth(),
    firstYear = yearPageStart(year);
  const columns = calendarColumns(view);
  const sign = rtl ? -1 : 1;
  let delta: number;
  switch (key) {
    case "ArrowRight":
      delta = sign;
      break;
    case "ArrowLeft":
      delta = -sign;
      break;
    case "ArrowUp":
      delta = -columns;
      break;
    case "ArrowDown":
      delta = columns;
      break;
    case "Home":
      delta = days ? 1 - active.getDate() : months ? -month : firstYear - year;
      break;
    case "End":
      delta = days
        ? daysInMonth(year, month) - active.getDate()
        : months
          ? 11 - month
          : firstYear + 23 - year;
      break;
    case "PageUp":
    case "PageDown": {
      const step = days ? (shift ? 12 : 1) : months ? 12 : 24 * 12;

      return shiftMonth(active, key === "PageDown" ? step : -step);
    }
    default:
      return null;
  }

  return days
    ? new Date(year, month, active.getDate() + delta)
    : shiftMonth(active, months ? delta : delta * 12);
}

/** Keep any period that intersects the allowed days selectable. */
export function calendarDisabled(
  date: Date,
  view: CalendarView,
  minDay: Date | null,
  maxDay: Date | null,
) {
  const year = date.getFullYear(),
    month = date.getMonth();
  const first =
    view === "day" ? date : new Date(year, view === "month" ? month : 0, 1);
  const last =
    view === "day"
      ? date
      : new Date(year, view === "month" ? month + 1 : 12, 0);
  return !!((minDay && last < minDay) || (maxDay && first > maxDay));
}

/** A calendar pick earlier than the start begins a new range. */
export function selectRangeDay(
  start: Date | null,
  end: Date | null,
  day: Date,
): [Date, Date | null] {
  return !start || end || isBefore(day, start) ? [day, null] : [start, day];
}
