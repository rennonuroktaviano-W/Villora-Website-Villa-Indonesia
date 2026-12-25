import * as T from "three";

/** Angka acak yang selalu sama tiap kali dimuat. */
export function dice(seed: number) {
  let a = seed * 7919 + 1;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
}
function noise(x: number, seed: number) {
  const at = (n: number) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), f = x - i;
  return at(i) + (at(i + 1) - at(i)) * f * f * (3 - 2 * f);
}

function collector() {
  const position: number[] = [], normal: number[] = [], color: number[] = [], uv: number[] = [];
  return {
    tri(points: T.Vector3[], n: T.Vector3 | T.Vector3[], c: T.Color | T.Color[], t: [number, number][] = [[0, 0], [1, 0], [0, 1]]) {
      points.forEach((p, i) => {
        const m = Array.isArray(n) ? n[i] : n, k = Array.isArray(c) ? c[i] : c;
        position.push(p.x, p.y, p.z); normal.push(m.x, m.y, m.z); color.push(k.r, k.g, k.b); uv.push(...t[i]);
      });
    },
    build() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      return g;
    },
  };
}
const UP = new T.Vector3(0, 1, 0);

function trunk(path: (t: number) => T.Vector3, radius: (t: number) => number, rings: number, sides: number, repeat: number) {
  const out = collector();
  const white = new T.Color(1, 1, 1);
  const at = (i: number, j: number) => {
    const t = i / rings, a = (j / sides) * Math.PI * 2, c = path(t), n = new T.Vector3(Math.cos(a), 0, Math.sin(a));
    return { p: c.addScaledVector(n, radius(t)), n, t: [(j / sides) * 2, t * repeat] as [number, number] };
  };
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j);
    for (const q of [[a, c, b], [a, d, c]]) out.tri(q.map((k) => k.p), q.map((k) => k.n), white, q.map((k) => k.t));
  }
  return out.build();
}

/** Pohon kelapa: batang melengkung dan pelepah dengan anak daun satu per satu. */
export function palm(seed: number, fine = true) {
  const r = dice(seed);
  const height = 6.6 + r() * 1.6, lean = 0.7 + r() * 1.2;
  const path = (t: number) => new T.Vector3(lean * t * t, height * t, Math.sin(t * 3) * 0.12);
  const wood = trunk(path, (t) => 0.085 + 0.1 * (1 - t) ** 7 + 0.03 * (1 - t), 14, 8, 6);
  const out = collector();
  const top = path(1);
  const fronds = fine ? 22 : 15, leaflets = fine ? 26 : 13;
  for (let f = 0; f < fronds; f++) {
    const rank = f / fronds;
    const yaw = f * 2.39996 + r() * 0.3, lift = 1.25 - rank * 1.75 + r() * 0.15, length = 2.7 + r() * 0.7;
    const flat = new T.Vector3(Math.cos(yaw), 0, Math.sin(yaw)), across = new T.Vector3(-flat.z, 0, flat.x);
    const old = Math.max(0, rank - 0.78) * 3.4;
    const spine: T.Vector3[] = [top.clone()];
    let angle = lift;
    for (let i = 1; i <= leaflets; i++) {
      spine.push(spine[i - 1].clone().addScaledVector(flat, (Math.cos(angle) * length) / leaflets).addScaledVector(UP, (Math.sin(angle) * length) / leaflets));
      angle -= (1.5 + rank * 0.5) / leaflets * (0.5 + i / leaflets);
    }
    const tint = () => new T.Color().setRGB(0.09 + r() * 0.05 + old * 0.22, 0.2 + r() * 0.09 + old * 0.05, 0.035 + r() * 0.02);
    for (let i = 1; i < leaflets; i++) {
      const t = i / leaflets;
      const along = spine[i + 1].clone().sub(spine[i]).normalize();
      const span = 0.85 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.16)) ** 0.7 + 0.08;
      const width = (length / leaflets) * (fine ? 0.62 : 0.85);
      for (const s of [-1, 1]) {
        const c = tint().multiplyScalar(0.45 + 0.75 * t), tipColor = c.clone().multiplyScalar(1.4);
        const go = across.clone().multiplyScalar(s).addScaledVector(along, 0.55 + t * 0.5).addScaledVector(UP, 0.18 - r() * 0.2).normalize();
        const mid = spine[i].clone().addScaledVector(go, span * 0.55), tip = spine[i].clone().addScaledVector(go, span).addScaledVector(UP, -span * (0.32 + r() * 0.16));
        const w = along.clone().multiplyScalar(width / 2);
        const n = new T.Vector3().crossVectors(along, across).multiplyScalar(-1);
        if (n.y < 0) n.negate();
        n.addScaledVector(go, 0.35).normalize();
        const a = spine[i].clone().sub(w), b = spine[i].clone().add(w), d = mid.clone().sub(w), e = mid.clone().add(w);
        out.tri([a, b, e], n, [c, c, c]); out.tri([a, e, d], n, [c, c, c]); out.tri([d, e, tip], n, [c, c, tipColor]);
      }
      const v = across.clone().multiplyScalar(0.022 * (1.2 - t)), stalk = new T.Color(0.2, 0.22, 0.07);
      out.tri([spine[i].clone().sub(v), spine[i].clone().add(v), spine[i + 1].clone()], UP, stalk);
    }
    const base = across.clone().multiplyScalar(0.05), stalk = new T.Color(0.2, 0.19, 0.08);
    out.tri([spine[0].clone().sub(base), spine[0].clone().add(base), spine[2].clone()], UP, stalk);
  }
  return { wood, leaves: out.build(), height };
}

/** Cemara: kartu ranting bertekstur yang makin pendek ke pucuk. */
export function pine(seed: number) {
  const r = dice(seed);
  const height = 8.5 + r() * 2;
  const wood = trunk((t) => new T.Vector3(0, height * t, 0), (t) => 0.17 * (1 - t) + 0.015, 6, 7, 5);
  const out = collector();
  const total = 210;
  for (let i = 0; i < total; i++) {
    const t = i / total, y = height * (0.13 + 0.86 * t), yaw = i * 2.39996 + r() * 0.5;
    const length = (2 * (1 - t) ** 0.8 + 0.25) * (0.8 + r() * 0.35), drop = -0.32 + t * 0.75 - r() * 0.12;
    const go = new T.Vector3(Math.cos(yaw) * Math.cos(drop), Math.sin(drop), Math.sin(yaw) * Math.cos(drop));
    const across = new T.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
    const lift = new T.Vector3().crossVectors(across, go).normalize();
    if (lift.y < 0) lift.negate();
    const o = new T.Vector3(0, y, 0), tip = o.clone().addScaledVector(go, length);
    const c = new T.Color().setScalar(0.55 + r() * 0.35 + t * 0.2);
    const n = go.clone().multiplyScalar(0.9).addScaledVector(UP, 0.5).normalize();
    const inner = c.clone().multiplyScalar(0.3);
    for (const s of [-1, 1]) {
      const side = across.clone().multiplyScalar(s * length * 0.42).addScaledVector(lift, -length * 0.1);
      const p = [o, tip, tip.clone().add(side), o.clone().add(side)];
      const v = s > 0 ? 1 : 0;
      out.tri([p[0], p[1], p[2]], n, [inner, c, c], [[0, 0.5], [1, 0.5], [1, v]]);
      out.tri([p[0], p[2], p[3]], n, [inner, c, inner], [[0, 0.5], [1, v], [0, v]]);
    }
  }
  return { wood, leaves: out.build(), height };
}

/** Satu rumpun rumput. */
export function tuft() {
  const r = dice(5), out = collector();
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28, d = r() * 0.07, h = 0.07 + r() * 0.08, b = r() * 6.28;
    const base = new T.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d), w = new T.Vector3(Math.cos(b) * 0.007, 0, Math.sin(b) * 0.007);
    const tip = base.clone().add(new T.Vector3(Math.cos(a) * h * 0.5, h, Math.sin(a) * h * 0.5));
    out.tri([base.clone().sub(w), base.clone().add(w), tip], UP, [new T.Color(0.6, 0.6, 0.6), new T.Color(0.6, 0.6, 0.6), new T.Color(1.25, 1.25, 1.1)]);
  }
  return out.build();
}

/** Deretan bukit di kejauhan. Kanal warna berisi ketinggian, untuk kabut di kaki bukit. */
export function ridge(radius: number, height: number, base: number, seed: number, trees: number) {
  const steps = 720, position: number[] = [], color: number[] = [], index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = t * Math.PI * 2;
    const wrap = Math.min(1, Math.min(t, 1 - t) * 20);
    let h = 0;
    for (const [f, k] of [[5, 0.55], [13, 0.27], [31, 0.12], [70, 0.06]]) h += noise(t * f, seed + f) * k;
    h = base + height * (0.12 + h * wrap) + noise(t * 420, seed) * trees + noise(t * 170, seed + 2) * trees;
    position.push(Math.cos(a) * radius, -12, Math.sin(a) * radius, Math.cos(a) * radius, h, Math.sin(a) * radius);
    color.push(0, 0, 0, 1, 1, 1);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  return g;
}

/** Tanah berbukit landai mengelilingi villa; `height(x, z)` memberi tinggi tanah. */
export function terrain(size: number, cells: number, height: (x: number, z: number) => number, tile: number) {
  const g = new T.PlaneGeometry(size, size, cells, cells).rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    // Titik dirapatkan ke tengah supaya tanah dekat villa lebih halus.
    const x = Math.sign(p.getX(i)) * (Math.abs(p.getX(i)) / (size / 2)) ** 2 * (size / 2), z = Math.sign(p.getZ(i)) * (Math.abs(p.getZ(i)) / (size / 2)) ** 2 * (size / 2);
    p.setXYZ(i, x, height(x, z), z);
    uv.setXY(i, x / tile, -z / tile);
  }
  g.computeVertexNormals();
  return g;
}
export { noise };
