import {describe, expect, it} from "vitest";
import {
  buildMonthMatrix,
  dateHint,
  parseDate,
} from "@material-expressive/core/dates";
import {
  isActivePath,
  resolveActive,
} from "@material-expressive/core/navigation";
import {
  outlineLength,
  sampleProfile,
  toPath,
} from "@material-expressive/core/shapes";
import {SLIDER_SIZES} from "@material-expressive/core/sliders";
import {
  MORPH_SPLINES,
  MORPH_TIMES,
  MORPH_VALUES,
} from "@material-expressive/core/loading-indicator";

describe("Local calendar dates", () => {
  it("uses the same regional order for the hint and parser", () => {
    expect(dateHint("es-AR")).toBe("DD/MM/YYYY");
    expect(dateHint("en-US")).toBe("MM/DD/YYYY");
    const leapDay = new Date(2024, 1, 29);
    expect(parseDate("29/02/2024", "es-AR")).toEqual(leapDay);
    expect(parseDate("02/29/2024", "en-US")).toEqual(leapDay);
    expect(parseDate("2024-02-29", "en-US", leapDay, leapDay)).toEqual(leapDay);
    expect(parseDate("28/02/2024", "es-AR", leapDay)).toBeUndefined();
    expect(parseDate("29/02/2025", "es-AR")).toBeUndefined();
    expect(parseDate("", "en-US")).toBeNull();
  });

  it("places the same month in Sunday and Monday grids", () => {
    const sunday = buildMonthMatrix(2024, 1, 0);
    const monday = buildMonthMatrix(2024, 1, 1);
    expect(sunday).toHaveLength(42);
    expect(sunday[4]).toEqual(new Date(2024, 1, 1));
    expect(monday[3]).toEqual(sunday[4]);
    expect(monday[31]).toEqual(new Date(2024, 1, 29));
    expect(monday[32]).toBeNull();
  });
});

it("matches whole navigation segments and respects explicit active state", () => {
  expect(isActivePath("/docs/", "/docs/table?theme=dark#usage")).toBe(true);
  expect(isActivePath("/docs", "/docs-old")).toBe(false);
  expect(isActivePath("/", "/docs")).toBe(false);
  expect(resolveActive(false, "/docs", "/docs")).toBe(false);
  expect(resolveActive(true, undefined, null)).toBe(true);
});

it("keeps radial outlines closed and morph timings aligned", () => {
  const points = sampleProfile(() => 1, 4);
  expect(outlineLength(points)).toBeCloseTo(4 * Math.SQRT2);
  expect(toPath(points)).toMatch(/^M1\.00 0\.00C.*Z$/);
  const paths = MORPH_VALUES.split(";");
  expect(paths.at(-1)).toEqual(paths[0]);
  expect(MORPH_TIMES.split(";")).toHaveLength(paths.length);
  expect(MORPH_SPLINES.split(";")).toHaveLength(paths.length - 1);
});

it("uses the same five logical track sizes on either slider axis", () => {
  expect(Object.values(SLIDER_SIZES).map((size) => size.track)).toEqual([
    16, 24, 40, 56, 96,
  ]);
});
