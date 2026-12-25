import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import data from "../../data/villas.json" with { type: "json" };
import { MODELS } from "../../../scripts/villa-import.mjs";
import { destinationPoints } from "../destinations.ts";
import { buildVilla, villaModels } from "./models.ts";

test("setiap model villa punya miniatur 3D yang utuh", () => {
  assert.deepEqual(Object.keys(villaModels).sort(), [...MODELS].sort());
  for (const type of MODELS) {
    const { group } = buildVilla(type);
    const size = new T.Box3().setFromObject(group).getSize(new T.Vector3());
    assert.ok(group.children.length > 25 && size.x < 15 && size.y > 4, `${type} ${size.toArray()}`);
  }
});
test("destinasi yang ada sekarang punya titik di peta", () => {
  for (const v of data) assert.ok(destinationPoints[v.destination], v.destination);
});
