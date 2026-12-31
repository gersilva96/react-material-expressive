import {test} from "node:test";
import assert from "node:assert/strict";
import {candidate} from "./vue-release.mjs";
const pkg = {name: "vue-material-expressive", version: "1.0.0"};
const notes = "## [1.0.0] - 2026-12-29\n\n### Added\n\n- Native controls";
const event = {
  ref: "refs/heads/main",
  previous: {...pkg, version: "0.9.0"},
  manifest: pkg,
  tag: "vue-v1.0.0",
  notes,
};
test("selects only an intentional stable Vue bump on main", () => {
  assert.equal(candidate(event), "1.0.0");
  assert.equal(candidate({...event, ref: "refs/heads/feature/vue"}), "");
  assert.equal(candidate({...event, previous: pkg}), "");
});
for (const [description, change] of Object.entries({
  "wrong workspace": {manifest: {...pkg, name: "react-material-expressive"}},
  "React tag": {tag: "v1.0.0"},
  "empty release notes": {notes: notes.split("- Native")[0]},
  rollback: {previous: {...pkg, version: "2.0.0"}},
  "private workspace": {manifest: {...pkg, private: true}},
})) {
  test("rejects " + description, () =>
    assert.throws(() => candidate({...event, ...change})),
  );
}
