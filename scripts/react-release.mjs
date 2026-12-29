import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

export function releaseNotes(tag, manifest, changelog) {
  if (manifest.name !== "react-material-expressive") {
    throw new Error("Unexpected React workspace");
  }
  if (!/^v\d+\.\d+\.\d+$/.test(tag) || tag !== "v" + manifest.version) {
    throw new Error("Expected a stable tag matching the React version");
  }

  const section = changelog
    .split(/^## /m)
    .slice(1)
    .find((text) => text.startsWith(`[${manifest.version}] - `));
  const notes = section
    ?.split(/\r?\n/)
    .slice(1)
    .join("\n")
    .split(/^\[[^\]]+\]:/m)[0]
    .trim();
  if (!notes || !notes.split("\n").some((line) => /^\s*[^#\s]/.test(line))) {
    throw new Error("Missing React release notes");
  }
  return notes;
}

export function stagingVersion(previous, manifest, changelog) {
  if (previous.name !== manifest.name || manifest.private) {
    throw new Error("Expected the public React workspace");
  }
  if (previous.version === manifest.version) return "";
  const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  if (!stable.test(previous.version) || !stable.test(manifest.version)) {
    throw new Error("Expected stable versions");
  }
  const before = previous.version.split(".").map(Number);
  const after = manifest.version.split(".").map(Number);
  const first = after.findIndex((part, i) => part !== before[i]);
  if (first < 0 || after[first] <= before[first]) {
    throw new Error("The React version must increase");
  }
  releaseNotes("v" + manifest.version, manifest, changelog);
  return manifest.version;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(
    readFileSync("packages/react/package.json", "utf8"),
  );
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  if (process.argv[2] === "--stage") {
    const previous = JSON.parse(readFileSync(process.argv[3], "utf8"));
    console.log(stagingVersion(previous, manifest, changelog));
  } else {
    console.log(releaseNotes(process.argv[2], manifest, changelog));
  }
}
