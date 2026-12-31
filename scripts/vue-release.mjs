import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const name = "vue-material-expressive";
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function candidate({ref, previous, manifest, tag, notes}) {
  if (ref !== "refs/heads/main") return "";
  if (manifest.name !== name || previous.name !== name || manifest.private)
    throw Error("Expected a public Vue workspace");
  const version = manifest.version;
  if (previous.version === version) return "";
  if (
    !stable.test(previous.version) ||
    !stable.test(version) ||
    tag !== "vue-v" + version
  )
    throw Error("Expected a stable Vue tag");
  const before = previous.version.split(".").map(Number);
  const after = version.split(".").map(Number);
  const index = after.findIndex((v, i) => v !== before[i]);
  if (index < 0 || after[index] < before[index])
    throw Error("Expected a Vue version increase");
  const section = notes
    .split(/^## /m)
    .find((s) => s.startsWith("[" + version + "] - "));
  if (!section || !/^[-*] \S/m.test(section))
    throw Error("Missing Vue release notes");
  return version;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (path) => JSON.parse(readFileSync(path, "utf8"));
  const manifest = read("packages/vue/package.json");
  console.log(
    candidate({
      ref: process.env.GITHUB_REF,
      previous: read(process.argv[2]),
      manifest,
      tag: "vue-v" + manifest.version,
      notes: readFileSync("packages/vue/CHANGELOG.md", "utf8"),
    }),
  );
}
