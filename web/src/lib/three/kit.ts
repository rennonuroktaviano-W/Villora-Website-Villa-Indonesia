import * as T from "three";

const paint = (color: string, extra: T.MeshStandardMaterialParameters = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...extra });

/** Kumpulan bentuk dasar untuk menyusun miniatur villa. Tanah berada di y = 0. */
export function createKit() {
  const m = {
    white: paint("#f6f2ea"), cream: paint("#e8d8bd"), wood: paint("#b57a48"), dark: paint("#5b3a26"),
    charcoal: paint("#2c3433"), thatch: paint("#a5824f"), tile: paint("#b4502f"), slate: paint("#3f5256"),
    grass: paint("#7fae55"), sand: paint("#f0d9a8"), soil: paint("#8a5f41"), stone: paint("#cfc9bb"),
    leaf: paint("#3f8f4f", { side: T.DoubleSide }), bush: paint("#4f9c52"), pine: paint("#2f6b4d"), rock: paint("#8d9390"),
    red: paint("#d42a55"), fire: paint("#ff8a3c", { emissive: "#ff6a1c", emissiveIntensity: 1.5 }),
    glow: paint("#ffe2ae", { emissive: "#ffb04d", emissiveIntensity: 0.2, roughness: 0.3 }),
    water: paint("#2fb7c4", { roughness: 0.12, metalness: 0.1 }),
  };
  type Paint = keyof typeof m;
  const group = new T.Group();
  const waters: T.Mesh[] = [];

  function put(geometry: T.BufferGeometry, material: Paint, x: number, y: number, z: number, parent: T.Object3D = group) {
    const mesh = new T.Mesh(geometry, m[material]);
    mesh.position.set(x, y, z);
    mesh.castShadow = material !== "water";
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  /** Titik y adalah alas balok. */
  const box = (w: number, h: number, d: number, material: Paint, x: number, y: number, z: number, parent?: T.Object3D) =>
    put(new T.BoxGeometry(w, h, d), material, x, y + h / 2, z, parent);

  /** Atap limas. `top` 0 berarti lancip, 1 berarti balok. */
  function hip(w: number, h: number, d: number, top: number, material: Paint, x: number, y: number, z: number) {
    const g = new T.CylinderGeometry(top * Math.SQRT1_2, Math.SQRT1_2, h, 4).rotateY(Math.PI / 4).scale(w, 1, d);
    return put(g.toNonIndexed(), material, x, y + h / 2, z);
  }
  /** Atap pelana, bubungannya sejajar sumbu z. */
  function gable(w: number, h: number, d: number, material: Paint, x: number, y: number, z: number) {
    const shape = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
    return put(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), material, x, y, z);
  }
  /** Jendela menyala. `turn` dalam seperempat putaran. */
  function pane(w: number, h: number, x: number, y: number, z: number, turn = 0) {
    const g = new T.Group();
    g.position.set(x, y + h / 2, z);
    g.rotation.y = (turn * Math.PI) / 2;
    put(new T.BoxGeometry(w + 0.1, h + 0.1, 0.06), "charcoal", 0, 0, 0, g);
    put(new T.BoxGeometry(w, h, 0.08), "glow", 0, 0, 0.01, g);
    if (w > 1) for (let i = 1; i < Math.round(w / 0.7); i++) put(new T.BoxGeometry(0.05, h, 0.1), "charcoal", -w / 2 + (w * i) / Math.round(w / 0.7), 0, 0.015, g);
    group.add(g);
    return g;
  }
  function water(w: number, d: number, x: number, y: number, z: number) {
    const g = new T.PlaneGeometry(w, d, Math.ceil(w * 5), Math.ceil(d * 5)).rotateX(-Math.PI / 2);
    const mesh = put(g, "water", x, y, z);
    mesh.userData = { action: "water", ripples: [] };
    waters.push(mesh);
    return mesh;
  }
  function pool(w: number, d: number, x: number, z: number) {
    const r = 0.18;
    for (const s of [-1, 1]) {
      box(w + r * 2, 0.28, r, "stone", x, 0, z + s * (d / 2 + r / 2));
      box(r, 0.28, d, "stone", x + s * (w / 2 + r / 2), 0, z);
    }
    water(w, d, x, 0.2, z);
  }

  function plant(x: number, z: number) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.userData.action = "tree";
    group.add(g);
    return g;
  }
  function leafGeometry(length: number) {
    const p: number[] = [];
    const n = 6;
    const at = (i: number, side: number) => {
      const t = i / n;
      const half = 0.19 * Math.sin(Math.PI * Math.min(1, t * 0.88 + 0.12)) * side;
      return [t * length, Math.sin(t * 2.2) * 0.42 - t * t * 0.95 - Math.abs(half) * 0.35, half];
    };
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      p.push(...at(i, 0), ...at(i + 1, 0), ...at(i + 1, s), ...at(i, 0), ...at(i + 1, s), ...at(i, s));
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  }
  function palm(x: number, z: number, height = 3, lean = 0.5) {
    const g = plant(x, z);
    const parts = 6;
    let top = new T.Vector3();
    for (let i = 0; i < parts; i++) {
      const next = new T.Vector3(lean * ((i + 1) / parts) ** 2, (height * (i + 1)) / parts, 0);
      const mesh = put(new T.CylinderGeometry(0.1 - i * 0.007, 0.125 - i * 0.007, next.distanceTo(top) + 0.03, 6), "wood", 0, 0, 0, g);
      mesh.position.lerpVectors(top, next, 0.5);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), next.clone().sub(top).normalize());
      top = next;
    }
    for (let i = 0; i < 9; i++) {
      const leaf = put(leafGeometry(1.45 + (i % 3) * 0.12), "leaf", top.x, top.y, top.z, g);
      leaf.rotation.y = (i / 9) * Math.PI * 2;
    }
    for (let i = 0; i < 3; i++) put(new T.IcosahedronGeometry(0.1), "dark", top.x + Math.cos(i * 2.1) * 0.14, top.y - 0.1, Math.sin(i * 2.1) * 0.14, g);
  }
  function pine(x: number, z: number, s = 1) {
    const g = plant(x, z);
    put(new T.CylinderGeometry(0.09, 0.12, 0.6, 6), "dark", 0, 0.3, 0, g);
    [[0.85, 1.2, 0.95], [0.66, 1.05, 1.65], [0.44, 0.95, 2.3]].forEach(([r, h, y]) => put(new T.ConeGeometry(r, h, 8), "pine", 0, y, 0, g));
    g.scale.setScalar(s);
  }
  function bush(x: number, z: number, s = 0.4) {
    const g = plant(x, z);
    put(new T.IcosahedronGeometry(s, 1), "bush", 0, s * 0.7, 0, g);
    put(new T.IcosahedronGeometry(s * 0.7, 1), "bush", s * 0.8, s * 0.45, s * 0.2, g);
  }
  const rock = (x: number, z: number, s = 0.4) => {
    const r = put(new T.DodecahedronGeometry(s), "rock", x, s * 0.4, z);
    r.rotation.set(x, z, s);
  };
  function lounger(x: number, z: number, turn = 0) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    box(0.42, 0.1, 0.75, "white", 0, 0.16, 0.1, g);
    const back = box(0.42, 0.1, 0.5, "white", 0, 0, 0, g);
    back.position.set(0, 0.36, -0.42);
    back.rotation.x = 0.9;
    group.add(g);
  }
  function umbrella(x: number, z: number, material: Paint = "red") {
    put(new T.CylinderGeometry(0.03, 0.03, 1.4, 6), "white", x, 0.7, z);
    put(new T.ConeGeometry(0.85, 0.4, 10), material, x, 1.5, z);
  }
  function lantern(x: number, y: number, z: number) {
    const l = put(new T.BoxGeometry(0.16, 0.24, 0.16), "glow", x, y, z);
    l.userData.action = "light";
  }
  function slab(w: number, d: number, h: number, material: Paint, y: number, x = 0, z = 0, r = 0.9) {
    const a = w / 2 - r, b = d / 2 - r;
    const s = new T.Shape();
    s.absarc(a, b, r, 0, Math.PI / 2);
    s.absarc(-a, b, r, Math.PI / 2, Math.PI);
    s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
    s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2);
    return put(g, material, x, y, z);
  }
  /** Pulau tempat villa berdiri. */
  function land(top: Paint = "grass") {
    slab(11, 9, 0.35, top, -0.35);
    slab(10.8, 8.8, 0.75, "soil", -1.1);
    slab(9.6, 7.6, 0.4, "rock", -1.5);
  }

  return { m, group, waters, put, box, hip, gable, pane, water, pool, palm, pine, bush, rock, lounger, umbrella, lantern, slab, land };
}
export type Kit = ReturnType<typeof createKit>;
