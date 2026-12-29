import {expect, it} from "vitest";
import {
  linearProgress,
  linearWave,
  circularProgress,
} from "@material-expressive/core/progress";
it("clamps linear values and adjusts the gap and stop inset", () => {
  expect(linearProgress(-1, 4)).toMatchObject({
    clamped: 0,
    height: 4,
    gap: 0,
    stopInset: 0,
    remaining: 100,
  });
  expect(linearProgress(110, 8, true)).toMatchObject({
    clamped: 100,
    height: 14,
    gap: 4,
    stopInset: 2,
    remaining: 0,
  });
});
it("adds a full spare wavelength to the measured width", () => {
  expect(linearWave(80, 4).pathLength).toBe(120);
  expect(linearWave(81, 4).pathLength).toBe(160);
});
it("clamps circular progress and leaves gaps only for partial arcs", () => {
  const empty = circularProgress(-15, 48, 4),
    full = circularProgress(110, 48, 4);
  expect(empty.trackLength).toBe(empty.circumference);
  expect(full.trackLength).toBe(0);
  const half = circularProgress(50, 48, 4);
  expect(half.trackLength).toBeCloseTo(half.circumference / 2 - 8);
  expect(half.trackOffset).toBeCloseTo(-half.activeLength - 4);
});
it("flattens determinate waves at the amplitude boundaries", () => {
  for (const value of [0, 10, 95, 100])
    expect(circularProgress(value, 48, 4, true).wavePaths).toBeNull();
  const ring = circularProgress(50, 48, 4, true);
  expect(ring.wavePaths).toHaveLength(17);
  expect(ring.wavePaths?.[0]).toBe(ring.wavePaths?.[16]);
  expect(ring.waveLength).toBeGreaterThan(ring.circumference);
  expect(circularProgress(0, 48, 4, true, true).wavePaths).toHaveLength(17);
});
