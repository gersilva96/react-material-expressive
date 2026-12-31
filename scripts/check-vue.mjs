import {readFileSync, readdirSync} from "node:fs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {renderToString} from "vue/server-renderer";
import {createSSRApp, h} from "vue";

const [pack] = Object.values(JSON.parse(readFileSync(0, "utf8")));
assert.equal(pack.name, "vue-material-expressive");
const dir = "packages/vue/";
const pkg = JSON.parse(readFileSync(dir + "package.json", "utf8"));
assert.equal(pkg.peerDependencies.vue, "^3.5.0");
const files = pack.files.map(({path}) => path);
for (const name of [
  "LICENSE",
  "CHANGELOG.md",
  "README.md",
  "package.json",
  "llms.txt",
  "dist/index.js",
  "dist/index.cjs",
  "dist/index.d.ts",
  "dist/index.d.cts",
  "dist/styles.css",
  "dist/theme.css",
])
  assert.ok(files.includes(name), name);
const readme = readFileSync(dir + "README.md", "utf8");
const index = readFileSync(dir + "llms.txt", "utf8");
assert.match(readme, /npm install vue-material-expressive\b/);
assert.match(readme, /import "vue-material-expressive\/styles\.css"/);
// Keep the package pages navigable in the same order, with framework-specific examples.
const reactReadme = readFileSync("packages/react/README.md", "utf8");
const sections = (text) => text.match(/^#{2,3} .+$/gm);
assert.deepEqual(sections(readme), sections(reactReadme), "Package README sections differ");
const guideRoot =
  "https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/";
const guides = readdirSync("docs/vue/components").filter((name) =>
  name.endsWith(".md"),
);
assert.deepEqual(
  guides.sort(),
  readdirSync("docs/components")
    .filter((name) => name.endsWith(".md"))
    .sort(),
);
for (const name of guides) {
  const relative = "docs/components/" + name;
  assert.ok(files.includes(relative), relative);
  assert.deepEqual(
    readFileSync(dir + relative),
    readFileSync("docs/vue/components/" + name),
  );
  const link = `](${guideRoot}${name})`;
  assert.ok(readme.includes(link), `Missing Vue catalog link to ${name}`);
  assert.ok(index.includes(link), `Missing Vue llms.txt link to ${name}`);
}
for (const name of files) {
  assert.match(
    name,
    /^(?:LICENSE|CHANGELOG\.md|README\.md|package\.json|llms\.txt|docs\/components\/[\w-]+\.md|dist\/(?:index\.(?:cjs|js|d\.ts|d\.cts)|(?:styles|theme)\.css))$/,
  );
  if (name.startsWith("dist/"))
    assert.doesNotMatch(
      readFileSync(dir + name, "utf8"),
      /["'](?:react(?:-dom)?["'/]|@material-expressive\/core|\.\.\/.*src\/)/,
    );
}
assert.deepEqual(
  readFileSync(dir + "dist/theme.css"),
  readFileSync("packages/core/src/theme.css"),
);
const css = readFileSync(dir + "dist/styles.css", "utf8");
for (const token of [".btn", ".sizeM", "--md-sys-color-primary", ".px-16"])
  assert.ok(css.includes(token), token);
const esm = await import("vue-material-expressive");
const cjs = createRequire(import.meta.url)("vue-material-expressive");
assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).sort());
for (const {Button} of [esm, cjs])
  assert.match(
    await renderToString(
      createSSRApp({render: () => h(Button, {text: "Confirm"})}),
    ),
    />Confirm</,
  );
console.log("Verified Vue files, CSS and SSR in both module formats.");
