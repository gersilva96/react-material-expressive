// Copy shared files from the repository root into the npm package.
// The workspace owns its README and keeps it across builds.
import {copyFileSync, mkdirSync, readdirSync} from "node:fs";
import {join} from "node:path";

function copy(file) {
  copyFileSync(join("../..", file), file);
}

for (const file of ["LICENSE", "CHANGELOG.md", "llms.txt"]) {
  copy(file);
}

const components = "docs/components";
mkdirSync(components, {recursive: true});
for (const file of readdirSync(join("../..", components))) {
  if (file.endsWith(".md")) copy(join(components, file));
}
