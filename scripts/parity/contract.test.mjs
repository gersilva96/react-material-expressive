import test from "node:test";
import assert from "node:assert/strict";
import {compareSurface} from "./contract.mjs";

const reference = {
  roots: ["Menu", "Search", "SearchInput", "SliderDual"],
  children: ["Menu.Item", "Search.Input"],
  aliases: [
    ["Dropdown.Item", "Menu.Item"],
    ["Search.Input", "SearchInput"],
  ],
  types: {SliderDualValue: {min: "number", max: "number"}},
};
for (const [path, mutate] of [
  ["children.Search.Input", (x) => x.children.pop()],
  ["aliases.Dropdown.Item", (x) => x.aliases.shift()],
  [
    "types.SliderDualValue.min",
    (x) => (x.types.SliderDualValue.min = "string"),
  ],
  ["roots.Unknown", (x) => x.roots.push("Unknown")],
]) {
  test("reports " + path, () => {
    const copy = structuredClone(reference);
    assert.deepEqual(compareSurface(reference, copy), []);
    mutate(copy);
    assert.ok(compareSurface(reference, copy).includes(path));
  });
}
