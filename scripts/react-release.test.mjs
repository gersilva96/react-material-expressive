import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {releaseNotes, stagingVersion} from "./react-release.mjs";

const manifest = {name: "react-material-expressive", version: "2.0.1"};
const log = `## [Unreleased]

Pending

## [2.0.1] - 2026-12-26

### Fixed

- Form validation.

## [2.0.0] - 2026-12-22

Earlier changes.
`;

test("only a stable React tag for this workspace selects its notes", () => {
  assert.equal(
    releaseNotes("v2.0.1", manifest, log),
    "### Fixed\n\n- Form validation.",
  );
  for (const tag of ["vue-v2.0.1", "v2x0x1", "v2.0.1-rc.1", "v2.0.2"]) {
    assert.throws(() => releaseNotes(tag, manifest, log), /tag/i, tag);
  }
  assert.throws(
    () => releaseNotes("v2.0.1", {...manifest, name: "other"}, log),
    /workspace/i,
  );
});

test("a missing or empty release section stops publication", () => {
  for (const body of [
    "## [Unreleased]\n\nPending.",
    "## [2.0.1] - 2026-12-26\n\n### Fixed\n\n### Changed",
    "## [2.0.1] - 2026-12-26\n\n## [2.0.0] - 2026-12-22\n\nOlder.",
    "## [2.0.1] - 2026-12-26\n\n[2.0.1]: https://example.org",
  ]) {
    assert.throws(() => releaseNotes("v2.0.1", manifest, body), /notes/i);
  }
});

test("only a React version bump with release notes can stage", () => {
  const previous = {...manifest, version: "2.0.0"};
  assert.equal(stagingVersion(previous, manifest, log), "2.0.1");
  assert.equal(stagingVersion(manifest, manifest, log), "");
  assert.throws(() => stagingVersion(previous, manifest, ""), /notes/i);
  for (const invalid of [
    {...manifest, name: "@material-expressive/core"},
    {...manifest, private: true},
    {...manifest, version: "2.0.1-rc.0"},
    {...manifest, version: "1.9.0"},
    {...manifest, version: "02.0.1"},
  ]) {
    assert.throws(() => stagingVersion(previous, invalid, log));
  }
});

test("staging compares numeric version components", () => {
  const before = {...manifest, version: "1.10.22"};
  assert.equal(stagingVersion(before, manifest, log), "2.0.1");
  const after = {...manifest, version: "2.0.10"};
  const notes = log.replace("[2.0.1]", "[2.0.10]");
  assert.equal(stagingVersion(manifest, after, notes), after.version);
  assert.throws(() => stagingVersion(after, manifest, log), /increase/);
});

test("the release workflow stages once and never approves or publishes", () => {
  const workflow = readFileSync(".github/workflows/release.yml", "utf8");
  assert.equal(workflow.match(/npm stage publish\b/g)?.length, 1);
  assert.match(workflow, /npm ci --engine-strict --ignore-scripts/);
  assert.doesNotMatch(
    workflow,
    /\bnpm\s+(?:--\S+\s+)*(?:publish|stage\s+approve|dist-tag)\b/,
  );
});
