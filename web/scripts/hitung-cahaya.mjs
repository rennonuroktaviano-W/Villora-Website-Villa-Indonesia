// Menghitung cahaya pantulan tiap villa dan menyimpannya sebagai gambar di public/3d/cahaya.
// Jalankan lagi setiap kali bentuk villa di src/lib/three/models.ts berubah:
//   npm install --no-save three-mesh-bvh @gltf-transform/core @gltf-transform/extensions meshoptimizer
//   node scripts/hitung-cahaya.mjs [model] [--cepat]
// --cepat menghitung kasar, cukup untuk melihat hasil sementara.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isMainThread, Worker, workerData } from "node:worker_threads";
import sharp from "sharp";
import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { ATLAS, fingerprint, packAtlas } from "../src/lib/three/kit.ts";
import { LIGHT_RANGE, skies, skyTurn, surfaces, villaFile } from "../src/lib/three/materials.ts";
import { buildVilla, villaModels } from "../src/lib/three/models.ts";

const web = path.resolve(import.meta.dirname, "..");
const out = path.join(web, "public/3d/cahaya");
const CH = 10; // tiga waktu kali RGB, lalu lampu
const THREADS = 5;

if (isMainThread) {
  fs.mkdirSync(out, { recursive: true });
  const [only] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const rays = process.argv.includes("--cepat") ? [6, 20] : [20, 20, 72];
  for (const type of only ? [only] : Object.keys(villaModels)) {
    const { slots, cells } = packAtlas(buildVilla(type).kit);
    const count = slots.reduce((n, s) => { const [w, h] = cells(s); return n + coarse(w) * coarse(h); }, 0);
    const floats = () => new Float32Array(new SharedArrayBuffer(count * CH * 4));
    const shared = { direct: floats(), bounce: floats(), next: floats(), valid: new Uint8Array(new SharedArrayBuffer(count)).fill(1), gate: new Int32Array(new SharedArrayBuffer(8)) };
    await Promise.all(Array.from({ length: THREADS }, (_, id) => new Promise((done, fail) => {
      new Worker(import.meta.filename, { workerData: { type, rays, id, ...shared }, env: process.env }).on("error", fail).on("exit", (code) => (code ? fail(new Error(`${type} gagal`)) : done()));
    })));
  }
} else await bake(workerData);

function coarse(cell) { return Math.max(2, Math.ceil((cell - 4) / 2)); }
/** Semua pekerja saling menunggu di sini sebelum lanjut. */
function meet(gate) {
  const round = Atomics.load(gate, 1);
  if (Atomics.add(gate, 0, 1) === THREADS - 1) { Atomics.store(gate, 0, 0); Atomics.add(gate, 1, 1); Atomics.notify(gate, 1); } else Atomics.wait(gate, 1, round);
}

async function bake({ type, rays: passes, id, direct, bounce, next, valid, gate }) {
  const started = Date.now();
  const require = createRequire(process.env.MODUL ?? import.meta.url);
  const load = (name) => import(pathToFileURL(require.resolve(name)).href);
  const { MeshBVH } = await load("three-mesh-bvh");
  const { NodeIO } = await load("@gltf-transform/core");
  const { ALL_EXTENSIONS } = await load("@gltf-transform/extensions");
  const { MeshoptDecoder } = await load("meshoptimizer");
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });

  const { kit, setting } = buildVilla(type);
  const { slots, cells } = packAtlas(kit);
  const times = Object.keys(skies);

  // Segitiga seluruh villa, ditambah perabot dan tanaman sebagai penghalang cahaya.
  const position = [];
  const owner = [];
  slots.forEach((s, i) => {
    const p = s.face.points;
    for (let k = 1; k < p.length - 1; k++) { for (const q of [p[0], p[k], p[k + 1]]) position.push(q.x, q.y, q.z); owner.push(i); }
  });
  for (const { id, at, turn, size } of kit.items) {
    if (/lantern|fire/.test(id)) continue;
    const doc = await io.read(path.join(web, `public/3d/benda/${id}.glb`));
    const place = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), turn), new T.Vector3(size, size, size));
    for (const node of doc.getRoot().listNodes()) {
      const m = place.clone().multiply(new T.Matrix4().fromArray(node.getWorldMatrix()));
      for (const prim of node.getMesh()?.listPrimitives() ?? []) {
        const index = prim.getIndices(), attribute = prim.getAttribute("POSITION");
        for (let i = 0; i < index.getCount(); i++) {
          const q = new T.Vector3(...attribute.getElement(index.getScalar(i), [])).applyMatrix4(m);
          position.push(q.x, q.y, q.z);
          if (i % 3 === 0) owner.push(-1);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(position, 3));
  const order = new Uint32Array(position.length / 3).map((_, i) => i);
  geometry.setIndex(new T.BufferAttribute(order, 1));
  const bvh = new MeshBVH(geometry, { indirect: true });

  // Langit
  const ground = { taman: [0.13, 0.17, 0.08], laut: [0.1, 0.24, 0.3], gunung: [0.12, 0.17, 0.08] }[setting];
  const sky = times.map((t) => {
    const file = fs.readFileSync(path.join(web, `public/3d/langit/${t}.hdr`));
    const { width, height, data } = new HDRLoader().setDataType(T.FloatType).parse(new Uint8Array(file).buffer);
    return { width, height, data, turn: skyTurn(t), power: skies[t].sky, sun: new T.Vector3(...skies[t].sun).normalize(), sunColor: skies[t].sunColor };
  });
  function skyRadiance(d, res) {
    sky.forEach((s, t) => {
      if (d.y < 0) {
        for (let c = 0; c < 3; c++) res[t * 3 + c] = ground[c] * (s.power + (s.sunColor[c] * Math.max(0, s.sun.y)) / Math.PI);
        return;
      }
      let u = ((Math.atan2(d.z, d.x) + s.turn) / (2 * Math.PI) + 0.5) % 1;
      if (u < 0) u += 1;
      const x = Math.min(s.width - 1, Math.floor(u * s.width)), y = Math.min(s.height - 1, Math.floor((Math.acos(Math.min(1, d.y)) / Math.PI) * s.height));
      const i = (y * s.width + x) * 4;
      for (let c = 0; c < 3; c++) res[t * 3 + c] = s.data[i + c] * s.power;
    });
    res[9] = 0;
  }

  // Titik hitung: setengah kerapatan peta akhir.
  let count = 0;
  for (const s of slots) {
    const [w, h] = cells(s);
    s.pw = w; s.ph = h; s.iw = w - 4; s.ih = h - 4;
    s.gw = coarse(w); s.gh = coarse(h);
    s.at = count; count += s.gw * s.gh;
  }
  const ray = new T.Ray();
  const p = new T.Vector3(), n = new T.Vector3(), tx = new T.Vector3(), ty = new T.Vector3(), d = new T.Vector3(), q = new T.Vector3();
  const blocked = (o, dir, far) => { ray.origin.copy(o); ray.direction.copy(dir); return bvh.raycastFirst(ray, T.DoubleSide, 0, far) !== null; };
  function point(s, i, j) {
    const inset = 0.015;
    const a = T.MathUtils.clamp((i / (s.gw - 1)) * s.w, Math.min(inset, s.w / 2), Math.max(s.w - inset, s.w / 2));
    const b = T.MathUtils.clamp((j / (s.gh - 1)) * s.h, Math.min(inset, s.h / 2), Math.max(s.h - inset, s.h / 2));
    n.copy(s.face.normal);
    p.copy(s.face.u).multiplyScalar(s.u0 + a).addScaledVector(s.v, s.v0 + b).addScaledVector(n, s.face.points[0].dot(n) + 0.012);
  }
  const each = (f) => { for (const s of slots) for (let j = 0; j < s.gh; j++) for (let i = 0; i < s.gw; i++) {
    const k = s.at + j * s.gw + i;
    if ((k >> 5) % THREADS === id) { point(s, i, j); f(s, k); }
  } };

  each((s, k) => {
    sky.forEach((l, t) => {
      const cos = l.sun.dot(n);
      if (cos > 0 && !blocked(p, l.sun, 80)) for (let c = 0; c < 3; c++) direct[k * CH + t * 3 + c] = l.sunColor[c] * cos;
    });
    for (const { at, power } of kit.lamps) {
      q.set(...at).sub(p);
      const r = q.length();
      const cos = q.multiplyScalar(1 / r).dot(n);
      const e = (power * cos) / Math.max(r * r, 0.05);
      if (e > 0.004 && !blocked(p, q, r - 0.03)) direct[k * CH + 9] += e;
    }
  });

  const radiance = new Float32Array(CH);
  function trace(dir) {
    ray.origin.copy(p); ray.direction.copy(dir);
    const hit = bvh.raycastFirst(ray, T.DoubleSide, 0, 200);
    if (!hit) { skyRadiance(dir, radiance); return 0; }
    const i = owner[hit.faceIndex];
    radiance.fill(0);
    if (i < 0) return 0;
    const s = slots[i];
    if (dir.dot(s.face.normal) > 0) return hit.distance < 1 ? 1 : 0;
    const a = Math.round(T.MathUtils.clamp((hit.point.dot(s.face.u) - s.u0) / (s.w || 1), 0, 1) * (s.gw - 1));
    const b = Math.round(T.MathUtils.clamp((hit.point.dot(s.v) - s.v0) / (s.h || 1), 0, 1) * (s.gh - 1));
    const k = (s.at + b * s.gw + a) * CH;
    const albedo = surfaces[s.face.material].albedo;
    for (let c = 0; c < CH; c++) radiance[c] = ((direct[k + c] + bounce[k + c]) * (c === 9 ? albedo[0] * 0.5 + albedo[1] * 0.5 : albedo[c % 3])) / Math.PI;
    return 0;
  }
  function gather(rays) {
    each((s, k) => {
      next.fill(0, k * CH, (k + 1) * CH);
      tx.set(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize();
      ty.crossVectors(n, tx);
      const spin = Math.random(), shift = Math.random();
      let inside = 0;
      for (let r = 0; r < rays; r++) {
        const e = (r + shift) / rays, a = (r * 0.61803398875 + spin) * Math.PI * 2, m = Math.sqrt(e);
        d.copy(tx).multiplyScalar(Math.cos(a) * m).addScaledVector(ty, Math.sin(a) * m).addScaledVector(n, Math.sqrt(1 - e));
        inside += trace(d);
        for (let c = 0; c < CH; c++) next[k * CH + c] += radiance[c];
      }
      if (inside > rays * 0.3) valid[k] = 0;
      for (let c = 0; c < CH; c++) next[k * CH + c] *= Math.PI / rays;
    });
    meet(gate);
    if (id === 0) bounce.set(next);
    meet(gate);
  }
  meet(gate);
  passes.forEach(gather);
  if (id > 0) return;

  // Titik yang tertanam di benda lain diisi dari tetangganya, lalu bintik dihaluskan.
  const total = new Float32Array(count * CH);
  for (let k = 0; k < count; k++) for (let c = 0; c < CH; c++) total[k * CH + c] = bounce[k * CH + c] + (c === 9 ? direct[k * CH + 9] : 0);
  const buffer = new Float32Array(count * CH);
  for (const s of slots) {
    const at = (i, j) => s.at + j * s.gw + i;
    for (let pass = 0; pass < 40; pass++) {
      const fill = [];
      let open = 0;
      for (let j = 0; j < s.gh; j++) for (let i = 0; i < s.gw; i++) {
        if (valid[at(i, j)]) continue;
        open++;
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < s.gw && b < s.gh && valid[at(a, b)]).map(([a, b]) => at(a, b));
        if (near.length) fill.push([at(i, j), near]);
      }
      if (!open || !fill.length) break;
      for (const [k, near] of fill) { for (let c = 0; c < CH; c++) total[k * CH + c] = near.reduce((v, m) => v + total[m * CH + c], 0) / near.length; valid[k] = 1; }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < s.gh; j++) for (let i = 0; i < s.gw; i++) for (let c = 0; c < CH; c++) {
        let v = 0, w = 0;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
          if (i + a < 0 || j + b < 0 || i + a >= s.gw || j + b >= s.gh) continue;
          const g = (a ? 1 : 2) * (b ? 1 : 2);
          v += total[at(i + a, j + b) * CH + c] * g; w += g;
        }
        buffer[at(i, j) * CH + c] = v / w;
      }
      total.set(buffer.subarray(s.at * CH, (s.at + s.gw * s.gh) * CH), s.at * CH);
    }
  }

  const images = [...times.map(() => Buffer.alloc(ATLAS * ATLAS * 3)), Buffer.alloc(ATLAS * ATLAS)];
  for (const s of slots) for (let y = 0; y < s.ph; y++) for (let x = 0; x < s.pw; x++) {
    const fx = (T.MathUtils.clamp(x - 2, 0, s.iw - 1) / (s.iw - 1)) * (s.gw - 1), fy = (T.MathUtils.clamp(y - 2, 0, s.ih - 1) / (s.ih - 1)) * (s.gh - 1);
    const x0 = Math.min(s.gw - 2, Math.floor(fx)), y0 = Math.min(s.gh - 2, Math.floor(fy)), a = fx - x0, b = fy - y0;
    const k = s.at + y0 * s.gw + x0, o = (s.y + y) * ATLAS + s.x + x;
    for (let c = 0; c < CH; c++) {
      const v = (total[k * CH + c] * (1 - a) + total[(k + 1) * CH + c] * a) * (1 - b) + (total[(k + s.gw) * CH + c] * (1 - a) + total[(k + s.gw + 1) * CH + c] * a) * b;
      const byte = Math.round(255 * Math.sqrt(Math.min(1, v / LIGHT_RANGE)));
      if (c === 9) images[3][o] = byte; else images[Math.floor(c / 3)][o * 3 + (c % 3)] = byte;
    }
  }

  // Cahaya sekitar untuk perabot dan tanaman, satu nilai per benda.
  const probe = (x, y, z) => {
    p.set(x, y, z);
    const sum = new Array(CH).fill(0), rays = 220;
    for (let r = 0; r < rays; r++) {
      const h = 1 - (2 * (r + 0.5)) / rays, a = r * 2.399963, m = Math.sqrt(1 - h * h);
      trace(d.set(Math.cos(a) * m, h, Math.sin(a) * m));
      for (let c = 0; c < CH; c++) sum[c] += radiance[c] / rays;
    }
    for (const { at, power } of kit.lamps) {
      q.set(...at).sub(p);
      const far = q.length();
      if (far < 0.7) { sum[9] += power * 0.2; continue; }
      if (!blocked(p, q.multiplyScalar(1 / far), far - 0.05)) sum[9] += (power / (far * far)) * 0.12;
    }
    return sum.map((v) => +v.toFixed(3));
  };
  const probes = {
    bentuk: fingerprint(kit),
    items: kit.items.map((i) => probe(i.at[0], i.at[1] + 1.15, i.at[2])),
    plants: kit.plants.map((i) => probe(i.x, i.y + (/palem|cemara/.test(i.kind) ? 3 : 0.6), i.z)),
  };
  const name = path.join(out, villaFile(type));
  await Promise.all(images.map((data, i) => sharp(data, { raw: { width: ATLAS, height: ATLAS, channels: i < 3 ? 3 : 1 } }).webp({ quality: 82, effort: 4 }).toFile(`${name}-${times[i] ?? "lampu"}.webp`)));
  fs.writeFileSync(`${name}.json`, JSON.stringify(probes));
  console.log(type, `${count} titik`, `${Math.round((Date.now() - started) / 1000)} detik`);
}
