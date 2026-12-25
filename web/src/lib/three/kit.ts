import * as T from "three";
import { itemScale, surfaces } from "./materials.ts";

const UP = new T.Vector3(0, 1, 0);
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

type Face = { material: string; points: T.Vector3[]; normal: T.Vector3; u: T.Vector3; detail: number; swap: boolean };
export type Opening = { a: number; b: number; y0?: number; y1?: number; panels?: number; open?: boolean; curtain?: boolean };
type Sides = Partial<Record<"front" | "right" | "back" | "left", Opening[]>>;
export type Rect = [x0: number, z0: number, x1: number, z1: number];
export type Lamp = { at: [number, number, number]; power: number };
export type Item = { id: string; at: [number, number, number]; turn: number; size: number };
export type Plant = { kind: string; x: number; y: number; z: number; size: number; turn: number };

export const ATLAS = 1024;
const PAD = 2;

/**
 * Menyusun villa dari bidang datar berukuran meter. Tiap bidang mendapat koordinat tekstur
 * dan tempat sendiri di peta cahaya. Nama bahan berakhiran "|" memutar arah serat.
 */
export function createKit() {
  const faces: Face[] = [];
  const glass: { points: T.Vector3[]; normal: T.Vector3 }[] = [];
  const pools: { rect: Rect; y: number }[] = [];
  const lamps: Lamp[] = [];
  const items: Item[] = [];
  const plants: Plant[] = [];
  const fires: [number, number, number][] = [];
  /** Area yang tidak ditumbuhi rumput. */
  const paved: Rect[] = [];

  function face(name: string, points: T.Vector3[], u?: T.Vector3, detail = 1) {
    const swap = name.endsWith("|");
    const normal = v(0, 0, 0);
    for (let i = 1; i < points.length - 1 && normal.lengthSq() < 1e-8; i++) {
      normal.crossVectors(points[i].clone().sub(points[0]), points[i + 1].clone().sub(points[0]));
    }
    if (normal.lengthSq() < 1e-10) return;
    normal.normalize();
    const axis = u?.clone() ?? (Math.abs(normal.y) > 0.95 ? v(1, 0, 0) : v(0, 0, 0).crossVectors(UP, normal).normalize());
    faces.push({ material: swap ? name.slice(0, -1) : name, points, normal, u: axis, detail, swap });
  }

  /** Balok pada kerangka bebas: `e` arah panjang, `n` arah luar. */
  function block(name: string, o: T.Vector3, e: T.Vector3, n: T.Vector3, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, inner = name) {
    const p = (s: number, y: number, t: number) => o.clone().addScaledVector(e, s).addScaledVector(UP, y).addScaledVector(n, t);
    face(name, [p(s0, y0, t1), p(s1, y0, t1), p(s1, y1, t1), p(s0, y1, t1)], e);
    face(inner, [p(s1, y0, t0), p(s0, y0, t0), p(s0, y1, t0), p(s1, y1, t0)], e.clone().negate());
    face(name, [p(s1, y0, t1), p(s1, y0, t0), p(s1, y1, t0), p(s1, y1, t1)]);
    face(name, [p(s0, y0, t0), p(s0, y0, t1), p(s0, y1, t1), p(s0, y1, t0)]);
    face(name, [p(s0, y1, t1), p(s1, y1, t1), p(s1, y1, t0), p(s0, y1, t0)], e);
    face(name, [p(s0, y0, t0), p(s1, y0, t0), p(s1, y0, t1), p(s0, y0, t1)], e);
  }
  /** x dan z di tengah, y di alas. */
  function box(name: string, w: number, h: number, d: number, x: number, y: number, z: number, turn = 0) {
    const e = v(Math.cos(turn), 0, -Math.sin(turn));
    block(name, v(x, y, z), e, v(0, 0, 0).crossVectors(e, UP), -w / 2, w / 2, 0, h, -d / 2, d / 2);
  }
  function post(name: string, r: number, h: number, x: number, y: number, z: number, sides = 10) {
    const at = (i: number, yy: number) => v(x + Math.cos((i / sides) * Math.PI * 2) * r, yy, z - Math.sin((i / sides) * Math.PI * 2) * r);
    for (let i = 0; i < sides; i++) face(name, [at(i, y), at(i + 1, y), at(i + 1, y + h), at(i, y + h)]);
    face(name, Array.from({ length: sides }, (_, i) => at(i, y + h)));
  }

  function pane(o: T.Vector3, e: T.Vector3, n: T.Vector3, s0: number, s1: number, y0: number, y1: number, t: number, panels: number) {
    const f = 0.055;
    const p = (s: number, y: number) => o.clone().addScaledVector(e, s).addScaledVector(UP, y).addScaledVector(n, t);
    glass.push({ points: [p(s0, y0), p(s1, y0), p(s1, y1), p(s0, y1)], normal: n.clone() });
    block("logam", o, e, n, s0, s1, y0, y0 + f, t - 0.05, t + 0.05);
    block("logam", o, e, n, s0, s1, y1 - f, y1, t - 0.05, t + 0.05);
    for (let i = 0; i <= panels; i++) {
      const s = T.MathUtils.clamp(s0 + ((s1 - s0) * i) / panels, s0 + f / 2, s1 - f / 2);
      block("logam", o, e, n, s - f / 2, s + f / 2, y0 + f, y1 - f, t - 0.045, t + 0.045);
    }
  }
  function curtain(o: T.Vector3, e: T.Vector3, n: T.Vector3, s0: number, s1: number, y0: number, y1: number, t: number) {
    const folds = Math.max(4, Math.round((s1 - s0) / 0.09));
    const p = (i: number, y: number) => o.clone().addScaledVector(e, s0 + ((s1 - s0) * i) / folds).addScaledVector(UP, y).addScaledVector(n, t + (i % 2 ? 0.05 : -0.05));
    for (let i = 0; i < folds; i++) {
      face("kain", [p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1)]);
      face("kain", [p(i + 1, y0), p(i, y0), p(i, y1), p(i + 1, y1)]);
    }
  }
  /** Dinding dari a ke b dengan bukaan. Sisi luar ada di kanan arah jalan. */
  function wall(name: string, a: [number, number], b: [number, number], y: number, h: number, openings: Opening[] = [], inner = "dinding", t = 0.2) {
    const o = v(a[0], y, a[1]);
    const e = v(b[0] - a[0], 0, b[1] - a[1]);
    const length = e.length();
    e.normalize();
    const n = v(0, 0, 0).crossVectors(e, UP);
    let s = 0;
    for (const w of [...openings].sort((p, q) => p.a - q.a)) {
      const y0 = w.y0 ?? 0.02;
      const y1 = w.y1 ?? h - 0.35;
      if (w.a > s) block(name, o, e, n, s, w.a, 0, h, -t, 0, inner);
      if (y0 > 0.05) block(name, o, e, n, w.a, w.b, 0, y0, -t, 0, inner);
      if (y1 < h) block(name, o, e, n, w.a, w.b, y1, h, -t, 0, inner);
      if (!w.open) pane(o, e, n, w.a, w.b, y0, y1, -t / 2, w.panels ?? Math.max(1, Math.round((w.b - w.a) / 1.3)));
      if (w.curtain !== false && !w.open && w.b - w.a > 1.5) {
        const c = Math.min(0.75, (w.b - w.a) * 0.16);
        curtain(o, e, n, w.a, w.a + c, 0.03, y1 + 0.1, -t - 0.14);
        curtain(o, e, n, w.b - c, w.b, 0.03, y1 + 0.1, -t - 0.14);
      }
      s = w.b;
    }
    if (s < length) block(name, o, e, n, s, length, 0, h, -t, 0, inner);
  }
  function room(name: string, [x0, z0, x1, z1]: Rect, y: number, h: number, sides: Sides, floor = "jati", ceiling = "plester", inner = "dinding") {
    wall(name, [x0, z1], [x1, z1], y, h, sides.front, inner);
    wall(name, [x1, z1], [x1, z0], y, h, sides.right, inner);
    wall(name, [x1, z0], [x0, z0], y, h, sides.back, inner);
    wall(name, [x0, z0], [x0, z1], y, h, sides.left, inner);
    plate(floor, [x0 + 0.05, z0 + 0.05, x1 - 0.05, z1 - 0.05], y + 0.02, 0.02);
    plate(ceiling, [x0 + 0.05, z0 + 0.05, x1 - 0.05, z1 - 0.05], y + h, 0.12);
  }

  /** Lantai atau pelat dengan lubang. `y` adalah permukaan atasnya. */
  function plate(name: string, [x0, z0, x1, z1]: Rect, y: number, thick: number, holes: Rect[] = [], detail = 1, side = name) {
    const top = (a: number, b: number, c: number, d: number) => {
      if (c - a < 0.001 || d - b < 0.001) return;
      face(name, [v(a, y, d), v(c, y, d), v(c, y, b), v(a, y, b)], undefined, detail);
      if (thick > 0.03) face(side, [v(a, y - thick, b), v(c, y - thick, b), v(c, y - thick, d), v(a, y - thick, d)], undefined, detail);
    };
    let x = x0;
    for (const [a, b, c, d] of [...holes].sort((p, q) => p[0] - q[0])) {
      top(x, z0, a, z1); top(a, z0, c, b); top(a, d, c, z1);
      x = c;
    }
    top(x, z0, x1, z1);
    if (thick > 0.03) {
      const y0 = y - thick;
      face(side, [v(x0, y0, z1), v(x1, y0, z1), v(x1, y, z1), v(x0, y, z1)]);
      face(side, [v(x1, y0, z1), v(x1, y0, z0), v(x1, y, z0), v(x1, y, z1)]);
      face(side, [v(x1, y0, z0), v(x0, y0, z0), v(x0, y, z0), v(x1, y, z0)]);
      face(side, [v(x0, y0, z0), v(x0, y0, z1), v(x0, y, z1), v(x0, y, z0)]);
    }
    if (name !== "rumput" && y < 1.2) paved.push([x0, z0, x1, z1]);
  }
  function pool(rect: Rect, y: number, rim: string, deep = 1.35) {
    const [x0, z0, x1, z1] = rect;
    const b = y - deep;
    face("kolam", [v(x0, b, z1), v(x1, b, z1), v(x1, b, z0), v(x0, b, z0)]);
    face("kolam", [v(x0, b, z0), v(x1, b, z0), v(x1, y, z0), v(x0, y, z0)]);
    face("kolam", [v(x1, b, z1), v(x0, b, z1), v(x0, y, z1), v(x1, y, z1)]);
    face("kolam", [v(x0, b, z1), v(x0, b, z0), v(x0, y, z0), v(x0, y, z1)]);
    face("kolam", [v(x1, b, z0), v(x1, b, z1), v(x1, y, z1), v(x1, y, z0)]);
    const r = 0.35;
    plate(rim, [x0 - r, z0 - r, x1 + r, z1 + r], y + 0.05, 0.12, [rect]);
    pools.push({ rect, y: y - 0.1 });
    lamps.push({ at: [x0 + 0.6, y - 0.7, (z0 + z1) / 2], power: 5 }, { at: [x1 - 0.6, y - 0.7, (z0 + z1) / 2], power: 5 });
  }

  /** Atap limas dengan tebal, talang, dan sisi bawah kayu. Puncaknya persegi `tw` kali `td`. */
  function hip(name: string, w: number, d: number, tw: number, td: number, h: number, x: number, y: number, z: number, thick = 0.18, under = "kayuGelap") {
    const ring = (a: number, b: number, yy: number) => [v(x - a / 2, yy, z + b / 2), v(x + a / 2, yy, z + b / 2), v(x + a / 2, yy, z - b / 2), v(x - a / 2, yy, z - b / 2)];
    const low = ring(w, d, y + thick), high = ring(tw, td, y + thick + h), lowIn = ring(w, d, y), highIn = ring(tw, td, y + h);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const tidy = (p: T.Vector3[]) => p.filter((q, k) => q.distanceToSquared(p[(k + 1) % p.length]) > 1e-6);
      face(name, tidy([low[i], low[j], high[j], high[i]]));
      face(under, tidy([lowIn[j], lowIn[i], highIn[i], highIn[j]]));
      face(name === "ilalang" ? name : under, [lowIn[i], lowIn[j], low[j], low[i]]);
    }
    if (tw > 0.01 && td > 0.01) face(name, high);
  }
  /** Atap pelana. Bubungan sejajar sumbu z, atau sumbu x bila `turned`. */
  function gable(name: string, w: number, d: number, h: number, x: number, y: number, z: number, { turned = false, thick = 0.18, under = "kayuGelap" } = {}) {
    const p = (a: number, yy: number, b: number) => (turned ? v(x + b, yy, z - a) : v(x + a, yy, z + b));
    for (const s of [-1, 1]) {
      const eave = (b: number, t: number) => p((s * w) / 2, y + t, b);
      const ridge = (b: number, t: number) => p(0, y + h + t, b);
      const f = d / 2, k = -d / 2;
      const order = (q: T.Vector3[]) => (s > 0 ? q : [...q].reverse());
      face(name, order([eave(f, thick), eave(k, thick), ridge(k, thick), ridge(f, thick)]));
      face(under, order([eave(k, 0), eave(f, 0), ridge(f, 0), ridge(k, 0)]));
      face(under, order([eave(f, 0), eave(k, 0), eave(k, thick), eave(f, thick)]));
      face(under, order([eave(f, 0), eave(f, thick), ridge(f, thick), ridge(f, 0)]));
      face(under, order([eave(k, thick), eave(k, 0), ridge(k, 0), ridge(k, thick)]));
    }
  }
  /** Dinding segitiga di bawah atap pelana, dua sisi. */
  function pediment(name: string, w: number, h: number, x: number, y: number, z: number, turned = false) {
    const p = (a: number, yy: number) => (turned ? v(x, yy, z - a) : v(x + a, yy, z));
    const q = [p(-w / 2, y), p(w / 2, y), p(0, y + h)];
    face(name, q);
    face(name, [q[1], q[0], q[2]]);
  }

  const lamp = (x: number, y: number, z: number, power = 14) => { lamps.push({ at: [x, y, z], power }); };
  /** Lampu gantung yang terlihat. */
  function pendant(x: number, y: number, z: number, power = 14, drop = 0.7) {
    box("logam", 0.02, drop, 0.02, x, y + 0.24, z);
    box("lampu", 0.3, 0.24, 0.3, x, y, z, 0.6);
    lamp(x, y - 0.12, z, power);
  }
  function lantern(x: number, y: number, z: number, power = 3) {
    items.push({ id: "wooden_lantern_01", at: [x, y, z], turn: x, size: 1 });
    lamp(x, y + 0.25, z, power);
  }
  const item = (id: string, x: number, y: number, z: number, turn = 0, size = 1) => { items.push({ id, at: [x, y, z], turn, size: size * (itemScale[id] ?? 1) }); };
  const plant = (kind: string, x: number, z: number, size = 1, y = 0) => { plants.push({ kind, x, y, z, size: size * (itemScale[kind] ?? 1), turn: x * 7.3 + z * 3.1 }); };
  function lounger(x: number, y: number, z: number, turn = 0) {
    const e = v(Math.cos(turn), 0, -Math.sin(turn));
    const n = v(0, 0, 0).crossVectors(e, UP);
    const o = v(x, y, z);
    block("jati|", o, e, n, -0.36, 0.36, 0.2, 0.27, -1, 1);
    for (const s of [-0.3, 0.3]) for (const t of [-0.9, 0.9]) block("jati|", o, e, n, s - 0.03, s + 0.03, 0, 0.2, t - 0.03, t + 0.03);
    block("kain", o, e, n, -0.33, 0.33, 0.27, 0.37, -0.3, 0.97);
    const p = (s: number, yy: number, t: number) => o.clone().addScaledVector(e, s).addScaledVector(UP, yy).addScaledVector(n, t);
    const a = [0.27, -0.3], b = [0.8, -0.92], c = [0.88, -0.84], d = [0.37, -0.22];
    face("kain", [p(-0.33, d[0], d[1]), p(0.33, d[0], d[1]), p(0.33, c[0], c[1]), p(-0.33, c[0], c[1])]);
    face("kain", [p(0.33, a[0], a[1]), p(-0.33, a[0], a[1]), p(-0.33, b[0], b[1]), p(0.33, b[0], b[1])]);
    face("kain", [p(-0.33, c[0], c[1]), p(0.33, c[0], c[1]), p(0.33, b[0], b[1]), p(-0.33, b[0], b[1])]);
    for (const s of [-0.33, 0.33]) { const q = [a, d, c, b].map(([yy, t]) => p(s, yy, t)); face("kain", s > 0 ? q.reverse() : q); }
  }
  function bed(x: number, y: number, z: number) {
    box("kayuDinding", 2.2, 0.3, 2.1, x, y, z);
    box("kain", 2, 0.28, 2, x, y + 0.3, z);
    box("kayuDinding", 2.4, 1.2, 0.1, x, y, z - 1.1);
    for (const s of [-0.5, 0.5]) box("kain", 0.75, 0.16, 0.42, x + s, y + 0.58, z - 0.72);
  }
  function parasol(x: number, y: number, z: number) {
    post("jati|", 0.035, 2.5, x, y, z, 6);
    hip("kain", 2.8, 2.8, 0.05, 0.05, 0.55, x, y + 2.1, z, 0.03, "kain");
  }

  return {
    faces, glass, pools, lamps, items, plants, paved, fires,
    face, block, box, post, wall, room, plate, pool, hip, gable, pediment, lamp, pendant, lantern, item, plant, lounger, bed, parasol,
  };
}
export type Kit = ReturnType<typeof createKit>;

type Slot = { face: Face; v: T.Vector3; u0: number; v0: number; w: number; h: number; x: number; y: number };

/** Menata semua bidang ke dalam satu peta cahaya. */
export function packAtlas(kit: Kit) {
  const slots: Slot[] = kit.faces.map((face) => {
    const axis = new T.Vector3().crossVectors(face.normal, face.u);
    const us = face.points.map((p) => p.dot(face.u)), vs = face.points.map((p) => p.dot(axis));
    const u0 = Math.min(...us), v0 = Math.min(...vs);
    return { face, v: axis, u0, v0, w: Math.max(...us) - u0, h: Math.max(...vs) - v0, x: 0, y: 0 };
  });
  const cells = (s: Slot, density: number) => [Math.max(2, Math.ceil(s.w * density * s.face.detail)) + PAD * 2, Math.max(2, Math.ceil(s.h * density * s.face.detail)) + PAD * 2];
  slots.sort((a, b) => b.h * b.face.detail - a.h * a.face.detail);
  const place = (density: number) => {
    let x = 0, y = 0, row = 0;
    for (const s of slots) {
      const [w, h] = cells(s, density);
      if (w > ATLAS) return false;
      if (x + w > ATLAS) { x = 0; y += row; row = 0; }
      if (y + h > ATLAS) return false;
      s.x = x; s.y = y; x += w; row = Math.max(row, h);
    }
    return true;
  };
  let low = 1, high = 80;
  while (high - low > 0.1) { const mid = (low + high) / 2; if (place(mid)) low = mid; else high = mid; }
  if (!place(low)) throw new Error("Peta cahaya tidak muat");
  return { slots, density: low, cells: (s: Slot) => cells(s, low) as [number, number] };
}

/** Menggabungkan bidang per bahan agar kartu grafis bekerja ringan. */
export function buildGeometry(kit: Kit) {
  const { slots, density } = packAtlas(kit);
  const groups = new Map<string, { position: number[]; normal: number[]; uv: number[]; uv1: number[] }>();
  for (const s of slots) {
    const { face } = s;
    let g = groups.get(face.material);
    if (!g) groups.set(face.material, (g = { position: [], normal: [], uv: [], uv1: [] }));
    const tile = surfaces[face.material].tile;
    const push = (p: T.Vector3) => {
      const a = p.dot(face.u), b = p.dot(s.v);
      g.position.push(p.x, p.y, p.z);
      g.normal.push(face.normal.x, face.normal.y, face.normal.z);
      g.uv.push(...(face.swap ? [b / tile, a / tile] : [a / tile, b / tile]));
      const cell = (value: number, size: number) => PAD + 0.5 + (size > 0 ? value / size : 0) * (Math.max(2, Math.ceil(size * density * face.detail)) - 1);
      g.uv1.push((s.x + cell(a - s.u0, s.w)) / ATLAS, (s.y + cell(b - s.v0, s.h)) / ATLAS);
    };
    for (let i = 1; i < face.points.length - 1; i++) [face.points[0], face.points[i], face.points[i + 1]].forEach(push);
  }
  return new Map([...groups].map(([name, g]) => {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(g.position, 3));
    geometry.setAttribute("normal", new T.Float32BufferAttribute(g.normal, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(g.uv, 2));
    geometry.setAttribute("uv1", new T.Float32BufferAttribute(g.uv1, 2));
    return [name, geometry] as const;
  }));
}

/** Penanda bentuk villa, untuk memastikan peta cahaya dihitung dari bentuk yang sama. */
export function fingerprint(kit: Kit) {
  let sum = 7;
  const add = (n: number) => { sum = (Math.imul(sum, 31) + Math.round(n * 1000)) | 0; };
  kit.faces.forEach((f) => f.points.forEach((p) => { add(p.x); add(p.y); add(p.z); }));
  kit.lamps.forEach((l) => { l.at.forEach(add); add(l.power); });
  [...kit.items.map((i) => i.at), ...kit.plants.map((p) => [p.x, p.y, p.z])].flat().forEach(add);
  return sum;
}
