import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LAYER_NOTES, layerNote } from "../src/layer-notes.js";

const layermap = JSON.parse(readFileSync(new URL("../../layermap.json", import.meta.url)));
const names = layermap.layers.map((l) => l.name);

test("every layer in layermap.json has a note, and no extras", () => {
  assert.deepEqual(Object.keys(LAYER_NOTES).sort(), [...names].sort());
});

test("notes have text and only name real layers", () => {
  for (const [name, note] of Object.entries(LAYER_NOTES)) {
    assert.ok(note.does && note.why, `${name} is missing text`);
    assert.ok(note.connects.length > 0, `${name} connects to nothing`);
    for (const other of note.connects) assert.ok(names.includes(other), `${name} → unknown ${other}`);
  }
});

test("connections are symmetric: if A touches B, B touches A", () => {
  for (const [name, note] of Object.entries(LAYER_NOTES)) {
    for (const other of note.connects) {
      assert.ok(LAYER_NOTES[other].connects.includes(name), `${name} → ${other} but not back`);
    }
  }
});

test("each cut layer joins exactly the layer below and the layer above", () => {
  assert.deepEqual(layerNote("via2").connects, ["met2", "met3"]);
  assert.deepEqual(layerNote("mcon").connects, ["li1", "met1"]);
});

test("unknown layer gives null", () => {
  assert.equal(layerNote("met6"), null);
});
