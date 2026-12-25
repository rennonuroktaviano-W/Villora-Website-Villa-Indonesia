import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as T from "three";
import data from "../../data/villas.json" with { type: "json" };
import { MODELS } from "../../../scripts/villa-import.mjs";
import { destinationPoints } from "../destinations.ts";
import { ATLAS, fingerprint, packAtlas } from "./kit.ts";
import { surfaces, villaFile } from "./materials.ts";
import { buildVilla, villaModels } from "./models.ts";

const file = (path: string) => new URL(`../../../public/3d/${path}`, import.meta.url);
test("setiap model villa punya bentuk 3D yang utuh dan semua berkasnya ada", () => {
  assert.deepEqual(Object.keys(villaModels).sort(), [...MODELS].sort());
  for (const type of MODELS) {
    const { kit } = buildVilla(type);
    const size = new T.Box3().setFromPoints(kit.faces.filter((f) => f.material !== "rumput").flatMap((f) => f.points)).getSize(new T.Vector3());
    assert.ok(kit.faces.length > 200 && kit.pools.length + kit.fires.length > 0 && size.x < 30 && size.y > 6, `${type} ${size.toArray()}`);
    for (const { material } of kit.faces) for (const part of ["warna", "normal", "arm"]) {
      const { tex } = surfaces[material];
      if (tex) assert.ok(existsSync(file(`tekstur/${tex}-${part}.webp`)), `${tex}-${part}`);
    }
    for (const { id } of kit.items) assert.ok(existsSync(file(`benda/${id}.glb`)), id);
  }
});
test("peta cahaya dihitung dari bentuk villa yang sekarang", () => {
  for (const type of MODELS) {
    const { kit } = buildVilla(type);
    const saved = JSON.parse(readFileSync(file(`cahaya/${villaFile(type)}.json`), "utf8"));
    assert.equal(saved.bentuk, fingerprint(kit), `${type}: jalankan node scripts/hitung-cahaya.mjs`);
    assert.deepEqual([saved.items.length, saved.plants.length], [kit.items.length, kit.plants.length]);
    for (const part of ["pagi", "sore", "malam", "lampu"]) assert.ok(existsSync(file(`cahaya/${villaFile(type)}-${part}.webp`)));
  }
});
test("tidak ada bidang villa yang bertumpuk di peta cahaya", () => {
  for (const type of MODELS) {
    const { slots, cells } = packAtlas(buildVilla(type).kit);
    const used = new Uint8Array(ATLAS * ATLAS);
    for (const s of slots) {
      const [w, h] = cells(s);
      for (let y = s.y; y < s.y + h; y++) for (let x = s.x; x < s.x + w; x++) { if (used[y * ATLAS + x]) assert.fail(type); used[y * ATLAS + x] = 1; }
    }
  }
});
test("destinasi yang ada sekarang punya titik di peta", () => {
  for (const v of data) assert.ok(destinationPoints[v.destination], v.destination);
});
