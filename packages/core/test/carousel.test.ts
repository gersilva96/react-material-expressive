import {describe, expect, it} from "vitest";
import {
  carouselGrid,
  carouselMask,
  carouselTranslations,
  carouselAspectRatio,
  carouselMaxWidth,
} from "@material-expressive/core/carousel";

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

it.each(["multi-browse", "hero", "centered-hero"] as const)(
  "keeps %s scroll keyframes aligned with the fallback in both directions",
  (layout) => {
    const grid = carouselGrid(layout, 12, 850, 400);
    for (let i = 0; i < 12; i++) {
      const stops = grid.stops(i);
      expect(stops[0].progress).toBe(0);
      expect(stops.at(-1)?.progress).toBe(1);
      for (let j = 1; j < stops.length; j++) {
        const start = stops[j - 1];
        const end = stops[j];
        const x = ((start.progress + end.progress) / 2) * grid.distance;
        const tile = grid.frame(-x)(i);
        expect(tile.size).toBeCloseTo((start.size + end.size) / 2);
        if (tile.size) {
          expect(tile.offset).toBeCloseTo((start.offset + end.offset) / 2);
          expect(tile.crop).toBeCloseTo((start.crop + end.crop) / 2);
        }
      }
    }
  },
);

it("keeps the number of keyframes per slide bounded for long lists", () => {
  const grid = carouselGrid("multi-browse", 1000, 360, 400);
  expect(grid.stops(500).length).toBeLessThanOrEqual(10);
});

it("mirrors both mask edges and the translation in RTL", () => {
  const tile = {size: 80, offset: 18, crop: -12};
  expect(carouselMask(tile, 120, false)).toEqual({
    left: 12,
    right: 28,
    translateX: 6,
  });
  expect(carouselMask(tile, 120, true)).toEqual({
    left: 28,
    right: 12,
    translateX: -6,
  });
});
it.each(["multi-browse", "hero", "centered-hero"] as const)(
  "preserves visible width for %s masks across the scroll range",
  (layout) => {
    const grid = carouselGrid(layout, 6, 360, 400);
    for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
      const frame = grid.frame(fraction * grid.distance);
      for (let i = 0; i < 6; i++) {
        const tile = frame(i);
        const ltr = carouselMask(tile, grid.large, false);
        const rtl = carouselMask(tile, grid.large, true);
        for (const rtl of [true, false]) {
          const [leftClip, rightClip, media] = carouselTranslations(
            tile,
            grid.large,
            rtl,
          );
          const slot = rtl
            ? -tile.offset - tile.size + grid.large
            : tile.offset;
          expect(leftClip).toBeCloseTo(slot);
          expect(grid.large + rightClip).toBeCloseTo(tile.size);
          expect(leftClip + rightClip + media + grid.large / 2).toBeCloseTo(
            slot + tile.size / 2,
          );
        }
        expect(grid.large - ltr.left - ltr.right).toBeCloseTo(tile.size);
        expect(rtl.left).toBeCloseTo(ltr.right);
        expect(rtl.translateX).toBeCloseTo(-ltr.translateX);
      }
    }
  },
);
it("clamps the preferred width and the uncontained tile ratio", () => {
  expect(carouselAspectRatio()).toBe(1);
  expect(carouselAspectRatio(0.3)).toBe(9 / 16);
  expect(carouselAspectRatio(3)).toBe(16 / 9);
  expect(carouselAspectRatio(1.5)).toBe(1.5);
  expect(carouselMaxWidth(64)).toBe(120);
  expect(carouselMaxWidth(400)).toBe(400);
});

describe.each(["multi-browse", "hero", "centered-hero"] as const)(
  "%s drag",
  (layout) => {
    it.each([280, 360, 850, 1200])(
      "uses the large tile pitch and fixed gaps at %ipx",
      (width) => {
        const count = 8;
        const grid = carouselGrid(layout, count, width, 400);
        expect(grid.stride).toBeCloseTo(grid.large + 8);
        expect(count * grid.stride + grid.trailingSpace - width).toBeCloseTo(
          grid.distance,
        );
        for (let sample = 0; sample <= 64; sample++) {
          const scroll = (grid.distance * sample) / 64;
          const frame = grid.frame(scroll);
          let previousEnd;
          for (let i = 0; i < count; i++) {
            const tile = frame(i);
            if (tile.size < 0.01) continue;
            const left = i * grid.stride - scroll + tile.offset;
            expect(tile.crop + grid.large / 2).toBeCloseTo(tile.size / 2);
            if (previousEnd !== undefined)
              expect(left - previousEnd).toBeCloseTo(8);
            previousEnd = left + tile.size;
          }
        }
      },
    );

    it("keeps the next item moving through a slow drag", () => {
      const grid = carouselGrid(layout, 6, 360, 400);
      const center = (scroll: number) => {
        const tile = grid.frame(scroll)(1);
        return grid.stride - scroll + tile.offset + tile.crop + grid.large / 2;
      };
      for (const x of [0, 20, 50, 100]) {
        expect(center(x) - center(x + 10)).toBeGreaterThan(5);
      }
    });
  },
);

it("leaves one slide entirely visible without any scroll range", () => {
  const grid = carouselGrid("hero", 1, 320, 400);
  expect(grid.distance).toBe(0);
  expect(grid.trailingSpace).toBe(0);
  expect(grid.stride).toBe(320);
});
