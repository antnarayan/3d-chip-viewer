import { test } from "node:test";
import assert from "node:assert/strict";
import { progressText } from "../src/progress.js";

test("shows megabytes received, one decimal", () => {
  assert.equal(progressText(0), "Loading model… 0.0 MB");
  assert.equal(progressText(9_412_345), "Loading model… 9.4 MB");
});

test("never shows a percentage, even past a compressed total", () => {
  // spm.glb is 13.8 MB but GitHub Pages sends it gzipped as 3.6 MB.
  assert.doesNotMatch(progressText(13_839_788), /%/);
});
