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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(
    readFileSync("packages/react/package.json", "utf8"),
  );
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  console.log(releaseNotes(process.argv[2], manifest, changelog));
}
