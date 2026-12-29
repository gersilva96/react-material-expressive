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
const core = JSON.parse(readFileSync("packages/core/package.json", "utf8"));
assert.equal(core.private, true, "The shared core must stay unpublished");
const files = pack.files.map(({path}) => path);
const docs = readdirSync("docs/components")
  .filter((name) => name.endsWith(".md"))
  .map((name) => "docs/components/" + name);
const copies = ["LICENSE", "CHANGELOG.md", "llms.txt", ...docs];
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

assert.deepEqual(
  files.sort(),
  ["package.json", "README.md", ...copies, ...dist].sort(),
);

// The React README is tracked in the workspace and must survive clean builds.
const readme = readFileSync(join(workspace, "README.md"), "utf8");
assert.notEqual(
  readme,
  readFileSync("README.md", "utf8"),
  "Root README shipped",
);
assert.match(readme, /npm install react-material-expressive\b/);
assert.match(readme, /import "react-material-expressive\/styles\.css"/);
const index = readFileSync(join(workspace, "llms.txt"), "utf8");
for (const file of docs) {
  assert.ok(
    readme.includes(`/${file})`),
    `Missing React catalog link to ${file}`,
  );
  assert.ok(index.includes(`](${file})`), `Missing llms.txt link to ${file}`);
}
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
// Workspace links can hide missing types or runtime code in local tests.
// Source maps can name the original files, but shipped imports must stand alone.
for (const file of [
  "package.json",
  ...dist.filter((f) => !f.endsWith(".map")),
]) {
  const content = readFileSync(join(workspace, file), "utf8");
  assert.doesNotMatch(
    content,
    /["'](?:@material-expressive\/core(?:\/|["'])|(?:\.\.\/)+core\/)/,
    `Unexpected internal workspace reference in ${file}`,
  );
}
assert.ok(
  readFileSync(join(workspace, "dist/theme.css")).equals(
    readFileSync("packages/core/src/theme.css"),
  ),
  "The raw theme must match the shared source",
);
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
