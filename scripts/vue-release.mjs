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
  releaseNotes(version, notes);
  return version;
}

function releaseNotes(version, changelog) {
  const section = changelog
    .split(/^## /m)
    .slice(1)
    .find((s) => s.startsWith("[" + version + "] - "));
  const notes = section?.split(/\r?\n/).slice(1).join("\n").trim();
  if (!notes || !/^[-*] \S/m.test(notes))
    throw Error("Missing Vue release notes");
  return notes;
}

export function releaseRecord({commit, version}, manifest, changelog) {
  if (typeof commit !== "string" || !/^[a-f0-9]{40}$/.test(commit))
    throw Error("Expected a full commit SHA");
  if (
    manifest.name !== name ||
    manifest.private ||
    !stable.test(version) ||
    manifest.version !== version
  )
    throw Error("Expected the matching stable Vue package");
  return {
    commit,
    version,
    tag: "vue-v" + version,
    notes: releaseNotes(version, changelog),
  };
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
