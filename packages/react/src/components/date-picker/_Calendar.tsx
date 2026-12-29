import {KeyboardEvent, useMemo, useRef, useState} from "react";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {cn} from "../../utils/helpers";
import {
  addMonths,
  buildMonthMatrix,
  clampDate,
  daysInMonth,
  formatMonthYear,
  isSameDay,
  isWithin,
  startOfDay,
  weekdayLabels,
} from "@material-expressive/core/dates";

export interface CalendarLabels {
  /** aria-label for the next-month button. Default "Next month". */
  nextMonth?: string;
  /** aria-label for the previous-month button. Default "Previous month". */
  previousMonth?: string;
  /** aria-label for the year-grid toggle. Default "Select year". */
  selectYear?: string;
  selectMonth?: string;
}

export interface CalendarProps {
  /** Docked calendars move focus into the grid on open. */
  focusOnMount?: boolean;
  /** Accessible names for the calendar controls. */
  labels?: CalendarLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  /** A day was activated. */
  onSelect: (date: Date) => void;
  /** Range endpoints (range mode). */
  rangeEnd?: Date | null;
  rangeStart?: Date | null;
  /** Highlight days between the range endpoints. */
  range?: boolean;
  scrollMonths?: boolean;
  /** Selected day (single mode). */
  value?: Date | null;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
}

const chevron = (d: "left" | "right" | "down") => (
  <svg
    aria-hidden
    className={cn("h-6 w-6 fill-current", d === "down" && "h-5 w-5")}
    viewBox="0 0 24 24">
    {d === "left" ? (
      <path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6z" />
    ) : d === "right" ? (
      <path d="M8.6 7.4 10 6l6 6-6 6-1.4-1.4 4.6-4.6z" />
    ) : (
      <path d="m7 10 5 5 5-5z" />
    )}
  </svg>
);

type View = "day" | "month" | "year";

function shiftMonth(date: Date, count: number) {
  const next = addMonths(date, count);
  next.setDate(
    Math.min(date.getDate(), daysInMonth(next.getFullYear(), next.getMonth())),
  );
  return next;
}

// The cursor drives the roving tab stop, independently of the committed selection.
function Calendar({
  focusOnMount = false,
  labels,
  locale,
  max,
  min,
  onSelect,
  range,
  scrollMonths = false,
  rangeEnd = null,
  rangeStart = null,
  value = null,
  weekStartsOn = 0,
}: CalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [cursor, setCursor] = useState(() =>
    startOfDay(value ?? rangeStart ?? today),
  );
  const [view, setView] = useState<View>("day");
  const grid = useRef<HTMLDivElement>(null);
  const pending = useRef(focusOnMount);
  const active = clampDate(cursor, min, max);
  const month = active.getMonth(),
    year = active.getFullYear();
  const firstYear = Math.floor(year / 24) * 24;
  const days = view === "day";
  const months = view === "month";
  const columns = days ? 7 : 3;
  const scrolling = days && scrollMonths;
  const scrollFocus = useRef(false);
  const previousFirst = useRef<number | null>(null);
  const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();
  const currentMonth = monthIndex(active);
  const first = Math.max(currentMonth - 3, min ? monthIndex(min) : -Infinity);
  const last = Math.min(currentMonth + 3, max ? monthIndex(max) : Infinity);
  const visibleMonths = useMemo(
    () =>
      Array.from(
        {length: scrolling ? Math.max(0, last - first + 1) : 0},
        (_, i) => {
          const date = new Date(
            Math.floor((first + i) / 12),
            (first + i) % 12,
            1,
          );
          return {
            date,
            cells: buildMonthMatrix(
              date.getFullYear(),
              date.getMonth(),
              weekStartsOn,
            ),
          };
        },
      ),
    [scrolling, first, last, weekStartsOn],
  );
  const dayFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        calendar: "gregory",
        day: "numeric",
        month: "long",
        weekday: "long",
        year: "numeric",
      }),
    [locale],
  );
  const monthLabel = labels?.selectMonth ?? "Select month";
  const yearLabel = labels?.selectYear ?? "Select year";
  const fields = useMemo(() => {
    if (scrolling) return [];
    if (view === "day") return buildMonthMatrix(year, month, weekStartsOn);
    return Array.from({length: view === "month" ? 12 : 24}, (_, i) =>
      view === "month"
        ? new Date(year, i, 1)
        : new Date(firstYear + i, month, 1),
    );
  }, [view, year, month, weekStartsOn, firstYear, scrolling]);
  const weekdays = weekdayLabels(weekStartsOn, locale);
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    calendar: "gregory",
  });
  const minDay = min ? startOfDay(min) : null,
    maxDay = max ? startOfDay(max) : null;

  // Every group has a heading and six week rows. Preserve its viewport
  // position as months enter or leave the bounded window on either side.
  const monthHeight = () =>
    grid.current?.querySelector<HTMLElement>('[role="rowgroup"]')
      ?.offsetHeight ?? 0;
  useIsomorphicLayoutEffect(() => {
    const root = grid.current;
    if (scrolling && root) {
      const height = monthHeight();
      const before = previousFirst.current;
      if (before === null || Math.abs(before - first) > 3) {
        root.scrollTop = (currentMonth - first) * height;
      } else if (before !== first) {
        root.scrollTop += (before - first) * height;
      }
      previousFirst.current = first;
    } else previousFirst.current = null;
    if (!pending.current) return;
    pending.current = false;
    grid.current
      ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
      ?.focus({preventScroll: scrollFocus.current});
    scrollFocus.current = false;
  }, [cursor, view, scrolling, first, currentMonth]);

  const onMonthScroll = () => {
    const root = grid.current;
    const height = monthHeight();
    if (!root || !height) return;
    const top = first + Math.floor(root.scrollTop / height);
    const header =
      root.querySelector<HTMLElement>('[role="columnheader"]')?.offsetHeight ??
      0;
    const bottom =
      first +
      Math.ceil(
        (root.scrollTop + Math.max(1, root.clientHeight - header)) / height,
      ) -
      1;
    if (currentMonth >= top && currentMonth <= bottom) return;
    const next = Math.max(first, Math.min(last, top));
    if (next === currentMonth) return;
    scrollFocus.current = root.contains(document.activeElement);
    pending.current = scrollFocus.current;
    setCursor(clampDate(shiftMonth(active, next - currentMonth), min, max));
  };

  const navigate = (date: Date, nextView: View = view) => {
    pending.current = true;
    setCursor(clampDate(date, min, max));
    setView(nextView);
  };
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.shiftKey &&
      (event.key.toLowerCase() === "m" || event.key.toLowerCase() === "y")
    ) {
      event.preventDefault();
      navigate(active, event.key.toLowerCase() === "m" ? "month" : "year");
      return;
    }
    if (!grid.current?.contains(event.target as Node)) return;
    let delta: number;
    const sign =
      getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    switch (event.key) {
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
        delta = days
          ? 1 - active.getDate()
          : months
            ? -month
            : firstYear - year;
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
        const step = days ? (event.shiftKey ? 12 : 1) : months ? 12 : 24 * 12;
        event.preventDefault();
        navigate(shiftMonth(active, event.key === "PageDown" ? step : -step));
        return;
      }
      default:
        return;
    }
    event.preventDefault();
    navigate(
      days
        ? new Date(year, month, active.getDate() + delta)
        : shiftMonth(active, months ? delta : delta * 12),
    );
  };
  const toggle = (target: View) =>
    navigate(active, view === target ? "day" : target);
  const renderCell = (d: Date | null, i: number) => {
    if (!d) return <div key={i} role="gridcell" className="h-12" />;
    const y = d.getFullYear(),
      m = d.getMonth();
    const first = days ? d : new Date(y, months ? m : 0, 1);
    const last = days ? d : new Date(y, months ? m + 1 : 12, 0);
    const disabled = !!(
      (minDay && last < minDay) ||
      (maxDay && first > maxDay)
    );
    const current = days
      ? isSameDay(d, active)
      : months
        ? m === month
        : y === year;
    const isStart = isSameDay(d, rangeStart);
    const isEnd = isSameDay(d, rangeEnd);
    const selected = days
      ? range
        ? isStart || isEnd
        : isSameDay(d, value)
      : current;
    const between = days && range && isWithin(d, rangeStart, rangeEnd);
    const isToday = days && isSameDay(d, today);
    const showBand =
      days &&
      range &&
      rangeStart &&
      rangeEnd &&
      !isSameDay(rangeStart, rangeEnd) &&
      (isStart || isEnd || between);
    return (
      <div
        role="gridcell"
        aria-selected={!!(selected || between)}
        className="relative flex h-12 min-w-0 items-center justify-center"
        key={i}>
        {showBand && (
          <span
            className={cn(
              "absolute h-10 bg-secondary-container",
              between && "inset-x-0",
              isStart && "start-1/2 end-0",
              isEnd && "start-0 end-1/2",
            )}
          />
        )}
        <button
          aria-current={isToday ? "date" : undefined}
          aria-label={
            days
              ? dayFormat.format(d)
              : months
                ? monthFormat.format(d)
                : String(y)
          }
          aria-pressed={selected}
          className={cn(
            "state-layer relative z-10 flex h-10 cursor-pointer items-center justify-center rounded-full text-body-large focus-visible:outline-2 focus-visible:outline-secondary",
            days ? "w-10" : "w-18",
            selected
              ? "bg-primary text-on-primary"
              : between
                ? "text-on-secondary-container"
                : isToday
                  ? "text-primary ring-1 ring-inset ring-primary"
                  : "text-on-surface",
            disabled && "pointer-events-none text-on-surface/38",
          )}
          disabled={disabled}
          onClick={() => {
            if (days) {
              setCursor(d);
              onSelect(d);
            } else
              navigate(shiftMonth(active, (y - year) * 12 + m - month), "day");
          }}
          tabIndex={current && !disabled ? 0 : -1}
          type="button">
          {days
            ? d.getDate()
            : months
              ? new Intl.DateTimeFormat(locale, {
                  month: "short",
                  calendar: "gregory",
                }).format(d)
              : y}
        </button>
      </div>
    );
  };
  const renderRows = (cells: (Date | null)[]) =>
    Array.from({length: cells.length / columns}, (_, row) => (
      <div
        key={row}
        role="row"
        className={days ? "grid grid-cols-7" : "grid grid-cols-3"}>
        {cells.slice(row * columns, (row + 1) * columns).map(renderCell)}
      </div>
    ));
  return (
    <div
      className={cn("flex flex-col px-3", scrollMonths && "h-full")}
      onKeyDown={move}>
      <div className="flex h-14 shrink-0 items-center justify-between">
        <div className="flex min-w-0 items-center" aria-live="polite">
          <button
            aria-label={monthLabel}
            aria-expanded={months}
            aria-keyshortcuts="Shift+M"
            className="state-layer flex h-12 min-w-0 cursor-pointer items-center rounded-full px-2 text-label-large text-on-surface-variant"
            onClick={() => toggle("month")}
            type="button">
            <span className="truncate">{monthFormat.format(active)}</span>
            {chevron("down")}
          </button>
          <button
            aria-label={yearLabel}
            aria-expanded={view === "year"}
            aria-keyshortcuts="Shift+Y"
            className="state-layer flex h-12 shrink-0 cursor-pointer items-center rounded-full px-2 text-label-large text-on-surface-variant"
            onClick={() => toggle("year")}
            type="button">
            {year}
            {chevron("down")}
          </button>
        </div>
        {days && (
          <div className="flex gap-1">
            {([-1, 1] as const).map((delta) => {
              const next = clampDate(shiftMonth(active, delta), min, max);
              return (
                <button
                  key={delta}
                  aria-label={
                    delta === 1
                      ? (labels?.nextMonth ?? "Next month")
                      : (labels?.previousMonth ?? "Previous month")
                  }
                  className="state-layer flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-on-surface-variant disabled:opacity-38 rtl:rotate-180"
                  disabled={next.getMonth() === month}
                  onClick={() => {
                    previousFirst.current = null;
                    setCursor(next);
                  }}
                  type="button">
                  {chevron(delta === 1 ? "right" : "left")}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div
        ref={grid}
        role="grid"
        aria-label={
          days
            ? formatMonthYear(active, locale)
            : months
              ? monthLabel
              : yearLabel
        }
        aria-multiselectable={days && range ? true : undefined}
        onScroll={scrolling ? onMonthScroll : undefined}
        className={cn(
          !days && "max-h-[288px] overflow-y-auto",
          scrolling &&
            "min-h-0 max-h-[48rem] scroll-pt-12 overflow-y-auto overscroll-contain [overflow-anchor:none]",
        )}>
        {days && (
          <div
            className={cn(
              "grid grid-cols-7",
              scrolling &&
                "sticky top-0 z-[var(--md-sys-z-sticky)] bg-surface-container-high",
            )}
            role="row">
            {weekdays.map((w, i) => {
              const title = new Intl.DateTimeFormat(locale, {
                weekday: "long",
              }).format(new Date(2023, 0, 1 + ((weekStartsOn + i) % 7)));
              return (
                <div
                  aria-label={title}
                  title={title}
                  className="flex h-12 items-center justify-center text-body-large text-on-surface"
                  key={i}
                  role="columnheader">
                  {w}
                </div>
              );
            })}
          </div>
        )}
        {scrolling
          ? visibleMonths.map(({date, cells}) => (
              <div key={date.getTime()} role="rowgroup">
                <div role="row">
                  <div
                    role="rowheader"
                    aria-colspan={7}
                    className="flex h-12 items-center px-3 text-title-small">
                    {formatMonthYear(date, locale)}
                  </div>
                </div>
                {renderRows(cells)}
              </div>
            ))
          : renderRows(fields)}
      </div>
    </div>
  );
}
export {Calendar};
