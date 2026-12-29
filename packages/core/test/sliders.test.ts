import {expect, it} from "vitest";
import {
  sliderLayout,
  moveHandle,
  sliderStops,
  handleOffset,
  sliderSegment,
} from "@material-expressive/core/sliders";

it("splits taps between the actual handle positions", () => {
  const layout = sliderLayout(-10, 10, {min: -8, max: 0}, 2);
  expect(layout).toEqual({
    start: 10,
    end: 50,
    handles: [10, 50],
    midpoint: 30,
    stopStep: 10,
  });
});
it("fills from the center in either direction", () => {
  expect(sliderLayout(0, 100, 25, undefined, true)).toMatchObject({
    start: 25,
    end: 50,
    handles: [25],
  });
  expect(sliderLayout(-10, 10, 5, undefined, true)).toMatchObject({
    start: 50,
    end: 75,
    handles: [75],
  });
  expect(sliderLayout(1, 1, 1, 1)).toMatchObject({
    start: 0,
    end: 0,
    stopStep: undefined,
  });
  expect(sliderLayout(1, 1, {min: 1, max: 1}, 1).midpoint).toBe(0);
});
it("preserves one step on either side without changing free movement", () => {
  const pair = {min: 0.15, max: 0.35};
  expect(moveHandle(pair, "min", 1, 0.1)).toEqual({min: 0.25, max: 0.35});
  expect(moveHandle(pair, "max", 0, 0.1)).toEqual({min: 0.15, max: 0.25});
  expect(moveHandle(pair, "min", 0.05, 0.1).min).toBe(0.05);
  expect(moveHandle({min: 0, max: 9}, "max", 0).max).toBe(1);
});
it("omits stops under handles and suppresses dense intermediate stops", () => {
  expect(sliderStops(0, 50, [50], 25, false)).toEqual([
    {pct: 0, active: true},
    {pct: 25, active: true},
    {pct: 75, active: false},
    {pct: 100, active: false},
  ]);
  expect(sliderStops(0, 50, [50], 1e-7, true)).toEqual([
    {pct: 100, active: false},
  ]);
  expect(sliderStops(0, 100, [100], 100 / 201, true)).toHaveLength(200);
  expect(sliderStops(0, 100, [100], 100 / 202, true)).toEqual([]);
  expect(
    sliderStops(0, 33.33333334, [33.33333334], 100 / 3, false),
  ).toHaveLength(3);
});
it("keeps handles inside the track and gaps beside them", () => {
  expect([0, 50, 100].map(handleOffset)).toEqual([2, 0, -2]);
  expect(sliderSegment(20, 20, [20])).toBeNull();
  expect(sliderSegment(0, 30, [30])).toMatchObject({
    first: true,
    last: false,
    leadingGap: 0,
    trailingGap: 8,
  });
});

it("retains distinct steps at fine precision and ignores grid noise", () => {
  const precise = moveHandle(
    {min: 4, max: 4.000000000000004},
    "min",
    4.00000000000001,
    1e-15,
    4,
  );
  expect(precise.min).toBe(4.000000000000003);
  expect(precise.min).toBeLessThan(precise.max);
  expect(moveHandle({min: 0, max: 0.1 + 0.2}, "min", 0.5, 0.1).min).toBe(0.2);
  expect(moveHandle({min: 0, max: 0.35}, "min", 0.5, 0.1).min).toBe(0.25);
});
