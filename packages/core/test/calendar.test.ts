import {expect, it} from "vitest";
import {
  calendarCells,
  calendarDisabled,
  monthWindow,
  monthGrids,
  moveCalendar,
  selectRangeDay,
  shiftMonth,
} from "@material-expressive/core/dates";

it("preserves the day through month shifts within the target month", () => {
  const january = new Date(2024, 0, 31),
    leap = new Date(2024, 1, 29);
  expect(shiftMonth(january, 1)).toEqual(leap);
  expect(moveCalendar(leap, "day", "PageDown", true)).toEqual(
    new Date(2025, 1, 28),
  );
  expect(january.getDate()).toBe(31);
});
it("navigates day, month and year grids without DOM keyboard events", () => {
  const d = new Date(2024, 5, 7);
  expect(moveCalendar(d, "day", "ArrowLeft", false, true)).toEqual(
    new Date(2024, 5, 8),
  );
  expect(moveCalendar(d, "day", "ArrowDown")).toEqual(new Date(2024, 5, 14));
  expect(moveCalendar(d, "month", "ArrowUp")).toEqual(new Date(2024, 2, 7));
  expect(moveCalendar(d, "month", "End")).toEqual(new Date(2024, 11, 7));
  expect(moveCalendar(d, "year", "PageUp")).toEqual(new Date(2000, 5, 7));
  expect(moveCalendar(d, "year", "Home")).toEqual(new Date(2016, 5, 7));
  expect(moveCalendar(d, "day", "Enter")).toBeNull();
  expect(calendarCells("year", 2024, 5, 0)).toHaveLength(24);
  expect(calendarCells("month", 2024, 5, 0)).toHaveLength(12);
});
it("bounds the seven-month window across a year boundary", () => {
  const {first, last} = monthWindow(
    new Date(2024, 0, 4),
    new Date(2023, 11, 30),
    new Date(2024, 1, 1),
  );
  const months = monthGrids(first, last, 1);
  expect(months.map((m) => m.date)).toEqual([
    new Date(2023, 11, 1),
    new Date(2024, 0, 1),
    new Date(2024, 1, 1),
  ]);
  expect(months[1].cells[0]).toEqual(new Date(2024, 0, 1));
  const full = monthWindow(new Date(2024, 0, 1));
  expect(full.last - full.first + 1).toBe(7);
});
it("keeps a partially available month or year selectable", () => {
  const min = new Date(2024, 3, 20);
  expect(calendarDisabled(new Date(2024, 3, 1), "month", min, null)).toBe(
    false,
  );
  expect(calendarDisabled(new Date(2024, 2, 1), "month", min, null)).toBe(true);
  expect(calendarDisabled(new Date(2024, 0, 1), "year", min, null)).toBe(false);
  expect(calendarDisabled(new Date(2025, 0, 1), "year", null, min)).toBe(true);
});
it("starts over on an earlier end or a complete range", () => {
  const a = new Date(2024, 0, 1),
    b = new Date(2024, 0, 2);
  expect(selectRangeDay(null, null, a)).toEqual([a, null]);
  expect(selectRangeDay(a, null, b)).toEqual([a, b]);
  expect(selectRangeDay(a, null, a)).toEqual([a, a]);
  expect(selectRangeDay(b, null, a)).toEqual([a, null]);
  expect(selectRangeDay(a, b, b)).toEqual([b, null]);
});
