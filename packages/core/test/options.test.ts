import {expect, it} from "vitest";
import {
  initialOption,
  moveOption,
  enabledOptionIndex,
} from "@material-expressive/core/options";

const choices = [
  {value: "a", disabled: true},
  {value: "b"},
  {value: "c", disabled: true},
  {value: "d"},
  {value: "e", disabled: true},
];

it("opens on an enabled selection or the first enabled item", () => {
  expect(initialOption(choices, "d")).toBe(3);
  expect(initialOption(choices, "a")).toBe(1);
  expect(initialOption(choices, "missing")).toBe(1);
});
it("resolves the current enabled index by value", () => {
  expect(enabledOptionIndex(choices, "b")).toBe(1);
  expect(enabledOptionIndex([...choices].reverse(), "b")).toBe(3);
  expect(enabledOptionIndex(choices, "a")).toBe(-1);
  expect(enabledOptionIndex(choices, undefined)).toBe(-1);
  expect(enabledOptionIndex([{value: ""}], "")).toBe(0);
});
it("enters, skips disabled items and wraps in either direction", () => {
  expect(moveOption(choices, -1, 1)).toBe(1);
  expect(moveOption(choices, -1, -1)).toBe(3);
  expect(moveOption(choices, 1, 1)).toBe(3);
  expect(moveOption(choices, 1, -1)).toBe(3);
  expect(moveOption(choices, 3, 1)).toBe(1);
  expect(moveOption(choices, 3, -1)).toBe(1);
});
it("handles empty, disabled and single-item lists", () => {
  expect(initialOption([], "a")).toBe(-1);
  expect(moveOption([], -1, -1)).toBe(-1);
  expect(moveOption([{value: "a", disabled: true}], -1, 1)).toBe(-1);
  expect(moveOption([{value: "a"}], 0, -1)).toBe(0);
});
