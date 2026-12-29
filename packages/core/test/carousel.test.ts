import {describe, expect, it} from "vitest";
import {carouselGrid} from "@material-expressive/core/carousel";

describe("Carousel snap geometry", () => {
  it("fits large, medium and small slots at compact widths", () => {
    const grid = carouselGrid("multi-browse", 5, 368, 400);
    const first = grid.frame(0);
    const widths = [0, 1, 2].map((i) => first(i).size);
    expect(widths[0]).toBeGreaterThan(widths[1]);
    expect(widths[1]).toBeGreaterThan(widths[2]);
    expect(widths[2]).toBeGreaterThanOrEqual(40);
    expect(widths[2]).toBeLessThanOrEqual(56);
    expect(widths[0] + widths[1] + widths[2] + 16).toBeCloseTo(368);
    expect(first(3).size).toBe(0);
    const last = grid.frame(grid.stride * 4);
    expect([2, 3, 4].map((i) => last(i).size)).toEqual(widths.reverse());
  });
  it("centers a hero between two previews and interpolates in either direction", () => {
    const grid = carouselGrid("centered-hero", 5, 400, 400);
    const middle = grid.frame(grid.stride);
    expect(middle(1).offset).toBe((400 - grid.large) / 2);
    expect(middle(0).size).toBe(middle(2).size);
    expect(grid.frame(grid.stride / 2)(1).size).toBeCloseTo(
      (grid.large + middle(0).size) / 2,
    );
    expect(grid.frame(-grid.stride)(1)).toEqual(middle(1));
  });
  it.each(["hero", "multi-browse"] as const)(
    "adds large %s tiles as the viewport grows",
    (layout) => {
      const grid = carouselGrid(layout, 10, 1100, 400);
      expect(grid.large).toBeLessThanOrEqual(400);
      expect(grid.frame(0)(1).size).toBe(grid.large);
    },
  );
});
