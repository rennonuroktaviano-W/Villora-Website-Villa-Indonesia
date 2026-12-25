import * as T from "three";
import type { Kit } from "./kit";
import { buildVilla } from "./models";
import { createStage, disposeTree, findAction, type StageOptions } from "./stage";

export type DayTime = "pagi" | "sore" | "malam";

const LIGHT = {
  pagi: { sun: "#fff3dc", power: 3, sky: "#e6f7ff", ground: "#a9bd8c", fill: 1.7, at: [7, 10, 8] },
  sore: { sun: "#ffb477", power: 3.3, sky: "#ffe0cf", ground: "#8d7f86", fill: 1.5, at: [9, 5.5, 7] },
  malam: { sun: "#9fb9ff", power: 1.3, sky: "#6b8bd0", ground: "#26345a", fill: 1.2, at: [6, 10, 5] },
} as const;

type Ripple = { x: number; z: number; age: number };
type Options = {
  type: string; time: DayTime; lamp: boolean;
  offset?: StageOptions["offset"]; fitWidth?: StageOptions["fitWidth"]; onLamp: () => void;
};

export function mountVillaScene(host: HTMLElement, options: Options) {
  const stage = createStage(host, {
    camera: [0, 11, 24.5], target: [0, 0.9, 0], fov: 30, fitWidth: options.fitWidth ?? (() => 13.5), yaw: -0.55, offset: options.offset,
  });
  const { scene, root, calm } = stage;

  const hemi = new T.HemisphereLight();
  const sun = new T.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 });
  const lampLight = new T.PointLight("#ffb765", 0, 11, 1.6);
  lampLight.position.set(0, 1.5, 2.2);
  scene.add(hemi, sun);
  root.add(lampLight);

  const clouds = new T.Group();
  const cloudPaint = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
  [[-5.2, 5.4, -3, 0.75], [4.6, 4.7, -4.6, 0.7], [-1.2, 5.9, -4.5, 0.5]].forEach(([x, y, z, s]) => {
    const cloud = new T.Group();
    [[0, 0, 0.75], [0.8, -0.1, 0.55], [-0.85, -0.12, 0.5], [0.3, 0.3, 0.5]].forEach(([dx, dy, r]) => {
      const puff = new T.Mesh(new T.IcosahedronGeometry(r, 4), cloudPaint);
      puff.position.set(dx, dy, 0);
      cloud.add(puff);
    });
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(s);
    cloud.userData = { action: "cloud", x, push: 0 };
    clouds.add(cloud);
  });
  root.add(clouds);

  let kit: Kit;
  let age = 0;
  let parts: { object: T.Object3D; scale: T.Vector3 }[] = [];
  function setType(type: string) {
    if (kit) { root.remove(kit.group); disposeTree(kit.group); }
    kit = buildVilla(type);
    root.add(kit.group);
    parts = kit.group.children.map((object) => ({ object, scale: object.scale.clone() }));
    age = calm ? 9 : 0;
  }

  let time = options.time;
  let lamp = options.lamp;
  const color = new T.Color();
  function light(amount: number) {
    const l = LIGHT[time];
    sun.color.lerp(color.set(l.sun), amount);
    hemi.color.lerp(color.set(l.sky), amount);
    hemi.groundColor.lerp(color.set(l.ground), amount);
    sun.intensity += (l.power - sun.intensity) * amount;
    hemi.intensity += (l.fill - hemi.intensity) * amount;
    sun.position.lerp(new T.Vector3(...l.at), amount);
    const glow = lamp ? (time === "malam" ? 1.7 : 0.9) : 0.02;
    kit.m.glow.emissiveIntensity += (glow - kit.m.glow.emissiveIntensity) * amount;
    kit.m.glow.color.lerp(color.set(lamp ? "#ffe2ae" : "#6f8f98"), amount);
    lampLight.intensity += ((lamp ? (time === "malam" ? 17 : 2) : 0) - lampLight.intensity) * amount;
  }

  function moveWater(mesh: T.Mesh, dt: number, now: number) {
    const p = mesh.geometry.attributes.position;
    const ripples: Ripple[] = mesh.userData.ripples;
    ripples.forEach((r) => { r.age += dt; });
    mesh.userData.ripples = ripples.filter((r) => r.age < 2.4);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      let y = Math.sin(x * 2.1 + now * 1.5) * 0.018 + Math.cos(z * 2.7 + now * 1.2) * 0.018;
      for (const r of ripples) {
        const d = Math.hypot(x - r.x, z - r.z) - r.age * 1.9;
        y += Math.exp(-d * d * 7) * Math.cos(d * 9) * 0.17 * Math.max(0, 1 - r.age / 2.4);
      }
      p.setY(i, y);
    }
    p.needsUpdate = true;
  }

  stage.onPick((hit, kind) => {
    const object = findAction(hit?.object);
    const inHouse = hit && !object && hit.point.y > 0.5;
    if (kind === "hover") { stage.canvas.style.cursor = object || inHouse ? "pointer" : "grab"; }
    if (!hit) return;
    const action = object?.userData.action;
    if (action === "water" && object) {
      const ripples: Ripple[] = object.userData.ripples;
      const at = object.worldToLocal(hit.point.clone());
      const recent = ripples.at(-1);
      if (kind === "click" || !recent || recent.age > 0.35) ripples.push({ x: at.x, z: at.z, age: 0 });
    } else if (action === "tree" && object) object.userData.sway = kind === "click" ? 1 : Math.max(object.userData.sway ?? 0, 0.5);
    else if (action === "cloud" && object) object.userData.push = kind === "click" ? 1.6 : Math.max(object.userData.push, 0.5);
    else if (kind === "click" && (action === "light" || inHouse)) options.onLamp();
  });

  setType(options.type);
  light(1);
  stage.onFrame((dt, now) => {
    if (age < 3) {
      age += dt;
      parts.forEach(({ object, scale }, i) => {
        const t = T.MathUtils.clamp((age - (i / parts.length) * 0.8) / 0.55, 0, 1);
        const ease = 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
        object.scale.copy(scale).multiplyScalar(Math.max(ease, 0.001));
      });
    }
    light(1 - Math.exp(-dt * 4));
    kit.group.position.y = Math.sin(now * 0.8) * 0.08;
    kit.waters.forEach((w) => moveWater(w, dt, now));
    kit.group.children.forEach((o) => {
      if (o.userData.action !== "tree") return;
      const sway = (o.userData.sway = (o.userData.sway ?? 0) * Math.exp(-dt * 1.6));
      o.rotation.z = Math.sin(now * 1.3 + o.position.x) * 0.02 + Math.sin(now * 9) * 0.13 * sway;
    });
    clouds.children.forEach((c, i) => {
      c.userData.push *= Math.exp(-dt * 0.7);
      c.position.x = c.userData.x + Math.sin(now * 0.25 + i * 2) * 0.7 + c.userData.push;
    });
  });

  return {
    setType,
    setTime(value: DayTime) { time = value; },
    setLamp(value: boolean) { lamp = value; },
    dispose: stage.dispose,
  };
}
