import assert from "node:assert/strict";
import {test} from "node:test";
import {releaseNotes} from "./react-release.mjs";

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
