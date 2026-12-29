// npm packages cannot include files from outside the workspace. Stage the
// public documentation beside package.json, keeping the root URLs stable.
import {copyFileSync, mkdirSync, readdirSync} from "node:fs";
import {join} from "node:path";

function copy(file) {
  copyFileSync(join("../..", file), file);
}

for (const file of ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt"]) {
  copy(file);
}

const components = "docs/components";
mkdirSync(components, {recursive: true});
for (const file of readdirSync(join("../..", components))) {
  if (file.endsWith(".md")) copy(join(components, file));
}
