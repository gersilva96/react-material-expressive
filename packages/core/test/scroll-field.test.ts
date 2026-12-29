import {expect, it} from "vitest";
import {
  wheelLayout,
  wheelIndex,
  wheelMotion,
  wheelScale,
  matchField,
  completeField,
  WHEEL_ROW,
} from "@material-expressive/core/scroll-field";

it("buffers whole cycles and keeps one item finite", () => {
  expect(wheelLayout(7, 3, true)).toEqual({offset: 63, center: 66, rows: 133});
  expect(wheelLayout(1, 0, true)).toEqual({offset: 0, center: 0, rows: 1});
  expect(wheelLayout(0, 0, true).rows).toBe(0);
});
it("wraps logical indices only when looping", () => {
  expect(wheelIndex(-1, 5, true)).toBe(4);
  expect(wheelIndex(6, 5, true)).toBe(1);
  expect(wheelIndex(-1, 5, false)).toBe(-1);
  expect(wheelIndex(5, 5, false)).toBe(-1);
  expect(wheelIndex(0, 0, true)).toBe(-1);
});
it("preserves fractional movement and commits only across a row boundary", () => {
  expect(wheelMotion(WHEEL_ROW * 1.49, 1, 4, 0)).toEqual({
    position: 1.49,
    recenter: false,
    changedIndex: null,
  });
  expect(wheelMotion(WHEEL_ROW * 1.5, 1.49, 4, 0).changedIndex).toBe(2);
  expect(wheelMotion(WHEEL_ROW * 20, 2, 4, 0).position).toBe(3);
  expect(wheelMotion(-10, 0, 4, 0).position).toBe(0);
  expect(wheelScale(0)).toBe(1);
  expect(wheelScale(0.5)).toBeCloseTo(51 / 57);
});
it("recenters at both physical ends without selecting a duplicate", () => {
  expect(wheelMotion(0, 60, 3, 60)).toEqual({
    position: 60,
    recenter: true,
    changedIndex: null,
  });
  expect(wheelMotion(122 * WHEEL_ROW, 121, 3, 60)).toEqual({
    position: 62,
    recenter: true,
    changedIndex: 2,
  });
});
it("distinguishes numbers, fixed digits and string completion", () => {
  expect(matchField([-1.5, 0], "-1.5")).toBe(-1.5);
  expect(matchField([0, 1], "")).toBeUndefined();
  expect(matchField([0, 1], "01", 2)).toBe(1);
  expect(matchField([0, 1], "001", 2)).toBeUndefined();
  expect(matchField(["One", "Two"], "two")).toBe("Two");
  expect(completeField(["One", "Only"], "o")).toBe("One");
  expect(completeField(["One"], "on")).toBe("on");
  expect(completeField([10, 20], "1")).toBe("1");
});
