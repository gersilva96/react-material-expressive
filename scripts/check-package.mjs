// Validate the installable workspace, including the npm file selection rules.
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

// npm 10/11 return an array. npm 12 keys workspace results by package name.
const packs = Object.values(JSON.parse(readFileSync(0, "utf8")));
assert.equal(packs.length, 1);
const [pack] = packs;
assert.equal(pack.name, "react-material-expressive");
const workspace = "packages/react";
const files = pack.files.map(({path}) => path);
const docs = readdirSync("docs/components")
  .filter((name) => name.endsWith(".md"))
  .map((name) => "docs/components/" + name);
const copies = ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt", ...docs];
const dist = [
  "index.js",
  "index.js.map",
  "index.cjs",
  "index.cjs.map",
  "index.d.ts",
  "index.d.cts",
  "styles.css",
  "theme.css",
].map((file) => "dist/" + file);

assert.deepEqual(files.sort(), ["package.json", ...copies, ...dist].sort());
for (const file of copies) {
  assert.ok(
    readFileSync(file).equals(readFileSync(join(workspace, file))),
    file,
  );
}
for (const entry of ["dist/index.js", "dist/index.cjs"]) {
  assert.match(
    readFileSync(join(workspace, entry), "utf8"),
    /^["']use client["'];/,
  );
}
// These selectors used to come from examples outside the workspace.
const css = readFileSync(join(workspace, "dist/styles.css"), "utf8");
for (const name of [
  "aspect-video",
  "bg-primary/15",
  "bg-tertiary/15",
  "blur",
  "italic",
  "left-1/4",
  "max-w-sm",
  "mx-0",
  "my-2",
  "overline",
  "pl-12",
  "pl-13",
  "text-tertiary",
  "top-10",
  "w-1/2",
  "z-40",
]) {
  assert.ok(css.includes("." + name.replace("/", "\\/") + "{"), name);
}
console.log(`Verified ${pack.id} (${files.length} files).`);
