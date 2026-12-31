import {defaults} from "./defaults.mjs";
import {deepStrictEqual} from "node:assert";
import {readFileSync, existsSync} from "node:fs";
import {inspectAdapter, compareSurface} from "./contract.mjs";
const read = (name) =>
  JSON.parse(readFileSync("tests/parity/" + name + ".json", "utf8"));
const reference = read("react-api");
deepStrictEqual(
  defaults("packages/react/src"),
  reference.defaults,
  "React component defaults changed",
);
const mapping = read("vue-map");
if (process.argv.includes("--strict")) {
  deepStrictEqual(
    Object.keys(mapping.contracts).sort(),
    [...reference.roots, ...reference.children].sort(),
    "Unmapped public paths",
  );
  deepStrictEqual(
    Object.keys(mapping.types).sort(),
    Object.keys(reference.types).sort(),
    "Unmapped public types",
  );
  for (const [key, entry] of Object.entries(mapping.contracts)) {
    if (!mapping.types[entry.type]) throw Error("Unknown props for " + key);
  }
}
for (const format of ["js", "cjs"]) {
  const load = (framework) =>
    inspectAdapter(
      "packages/" + framework + "/dist/index." + format,
      "packages/" +
        framework +
        "/dist/index.d." +
        (format === "js" ? "ts" : "cts"),
    );
  const react = await load("react");
  const errors = compareSurface(reference, react);
  if (errors.length) throw Error("React drift: " + errors.join(", "));
  const vue = existsSync("packages/vue/dist/index." + format)
    ? await load("vue")
    : {roots: [], children: [], aliases: [], types: {}};
  const pending = compareSurface(reference, vue, {types: mapping.types});
  const unexpected = pending.filter((key) => {
    const [field, name] = key.split(".");
    if (field === "types")
      return (
        !Object.hasOwn(reference.types, name) ||
        Object.hasOwn(mapping.types, name)
      );
    if (field === "aliases")
      return vue.roots.includes(name) || mapping.roots.includes(name);
    return (
      !reference.roots.includes(name) ||
      vue.roots.includes(name) ||
      mapping.roots.includes(name)
    );
  });
  const missing = Object.keys(reference.types).filter(
    (key) => !Object.hasOwn(mapping.types, key),
  );
  console.log(
    format,
    vue.roots.length,
    "roots,",
    vue.children.length,
    "children,",
    Object.keys(vue.types).length,
    "types. Pending:",
    reference.roots.filter((name) => !vue.roots.includes(name)).join(", "),
  );
  if (unexpected.length) throw Error("Vue drift: " + unexpected.join(", "));
  if (process.argv.includes("--strict") && (pending.length || missing.length))
    throw Error("Pending: " + pending.concat(missing).join(", "));
}
