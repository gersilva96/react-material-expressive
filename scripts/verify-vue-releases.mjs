import {execFileSync} from "node:child_process";
import {mkdtempSync, readFileSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {releaseRecord} from "./vue-release.mjs";

const records = JSON.parse(readFileSync(".github/vue-releases.json", "utf8"));
const releases = [];
for (const record of records) {
  const {commit} = record;
  if (typeof commit !== "string" || !/^[0-9a-f]{40}$/.test(commit))
    throw Error("Use a full commit SHA");
  execFileSync("git", ["merge-base", "--is-ancestor", commit, "origin/main"]);
  const file = (path) =>
    execFileSync("git", ["show", commit + ":packages/vue/" + path], {
      encoding: "utf8",
    });
  const release = releaseRecord(
    record,
    JSON.parse(file("package.json")),
    file("CHANGELOG.md"),
  );
  if (releases.some((entry) => entry.tag === release.tag))
    throw Error("Duplicate release " + release.tag);

  const work = mkdtempSync(join(tmpdir(), "verify-vue-"));
  try {
    const source = execFileSync("git", ["archive", commit], {
      maxBuffer: 64 * 1024 * 1024,
    });
    execFileSync("tar", ["xf", "-", "-C", work], {input: source});
    const run = (...args) =>
      execFileSync("npm", args, {cwd: work, stdio: ["ignore", 2, 2]});
    run("ci", "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund");
    run("run", "build:vue");
    run("pack", "--workspace=vue-material-expressive", "--ignore-scripts");
    const tarball = readFileSync(
      join(work, "vue-material-expressive-" + release.version + ".tgz"),
    );
    const integrity =
      "sha512-" + createHash("sha512").update(tarball).digest("base64");
    const published = execFileSync(
      "npm",
      [
        "view",
        "vue-material-expressive@" + release.version,
        "dist.integrity",
        "--registry=https://registry.npmjs.org/",
        "--prefer-online",
      ],
      {cwd: work, encoding: "utf8"},
    ).trim();
    if (published !== integrity)
      throw Error("npm integrity mismatch for " + release.tag);
    console.error("Verified", release.tag, commit, integrity);
    releases.push(release);
  } finally {
    rmSync(work, {recursive: true, force: true});
  }
}
if (!releases.length) throw Error("Expected at least one Vue release");
console.log("releases=" + JSON.stringify(releases));
