import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAcademyProgress } from "../academy-progress.js";

const tracks = [
  { id: "technical", lessons: [{ id: "ball-control" }, { id: "passing-receiving" }] },
  { id: "tactical", lessons: [{ id: "scan-before-receive" }] }
];

test("keeps current stable lesson codes", () => {
  assert.deepEqual(normalizeAcademyProgress(["ball-control", "scan-before-receive"], tracks), ["ball-control", "scan-before-receive"]);
});

test("migrates valid legacy track:index keys", () => {
  assert.deepEqual(normalizeAcademyProgress(["technical:0", "technical:1", "tactical:0"], tracks), ["ball-control", "passing-receiving", "scan-before-receive"]);
});

test("removes duplicates after migration", () => {
  assert.deepEqual(normalizeAcademyProgress(["technical:0", "ball-control", "technical:0"], tracks), ["ball-control"]);
});

test("rejects unknown tracks, unknown codes, and out-of-range indexes", () => {
  assert.deepEqual(normalizeAcademyProgress(["unknown:0", "technical:9", "not-a-lesson", "tactical:-1"], tracks), []);
});

test("rejects malformed values and non-array storage", () => {
  assert.deepEqual(normalizeAcademyProgress([null, 3, {}, "technical:", "technical:1:extra"], tracks), []);
  assert.deepEqual(normalizeAcademyProgress(null, tracks), []);
});

test("handles a track with no lessons safely", () => {
  assert.deepEqual(normalizeAcademyProgress(["empty:0"], [...tracks, { id: "empty", lessons: [] }]), []);
});
