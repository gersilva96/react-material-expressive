import {expect, it} from "vitest";
import {
  clockDial,
  displayHour,
  hourOfDay,
  timeValues,
  formatTimePart,
} from "@material-expressive/core/time";

it("round trips every hour through both cycles including midnight and noon", () => {
  for (const hours of timeValues("hour", 24)) {
    for (const cycle of [12, 24] as const) {
      const {hour, pm} = displayHour(hours, cycle);
      expect(hourOfDay(hour, cycle, pm)).toBe(hours);
    }
  }
  expect(displayHour(0, 12)).toEqual({hour: 12, pm: false});
  expect(displayHour(12, 12)).toEqual({hour: 12, pm: true});
  expect(hourOfDay(11, 12, true)).toBe(23);
  expect(formatTimePart(0)).toBe("00");
});
it("maps every dial position back to its value", () => {
  for (const field of ["hour", "minute"] as const) {
    for (const cycle of [12, 24] as const) {
      const dial = clockDial(field, cycle);
      for (const value of timeValues(field, cycle)) {
        const {x, y} = dial.position(value);
        expect(dial.at(x, y)).toBe(value);
      }
    }
  }
});
it("uses both rings in 24-hour mode and wraps minute steps", () => {
  const hours = clockDial("hour", 24);
  expect(hours.at(128, 27)).toBe(0);
  expect(hours.at(128, 68)).toBe(12);
  expect(hours.marks).toHaveLength(24);
  expect(hours.step(23, 1)).toBe(0);
  expect(clockDial("hour", 12).step(1, -1)).toBe(12);
  const minutes = clockDial("minute", 12);
  expect(minutes.step(59, 1)).toBe(0);
  expect(minutes.step(0, -1)).toBe(59);
  expect(minutes.at(127, 27)).toBe(0);
  expect(minutes.marks).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
});
