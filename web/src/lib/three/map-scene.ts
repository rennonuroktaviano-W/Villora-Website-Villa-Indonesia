import * as T from "three";
import outline from "@/data/indonesia.json";
import { createStage, findAction } from "./stage";

export type MapPin = { name: string; lon: number; lat: number; price: number };
const SCALE = 0.42;
const toX = (lon: number) => (lon - 118) * SCALE;
const toY = (lat: number) => (lat + 2.4) * SCALE;

type Options = { pins: MapPin[]; active: string; label: HTMLElement; onSelect: (name: string) => void };

export function mountMapScene(host: HTMLElement, options: Options) {
  const stage = createStage(host, {
    camera: [0, 13.5, 13], target: [0, 0, 0.3], fov: 32, fitWidth: () => 11.5, yaw: 0, yawLimit: 0.7,
  });
  const { scene, root } = stage;
  const map = new T.Group();
  root.add(map);
  scene.add(new T.HemisphereLight("#d8fff4", "#0a3a37", 1.5));
  const sun = new T.DirectionalLight("#fff0d2", 3);
  sun.position.set(-7, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.5, far: 40 });
  scene.add(sun);

  function island(rings: number[][][], color: string, depth: number) {
    const shapes = rings.map((ring) => new T.Shape(ring.map(([x, y]) => new T.Vector2(toX(x), toY(y)))));
    const g = new T.ExtrudeGeometry(shapes, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 0.9 }));
    mesh.castShadow = mesh.receiveShadow = true;
    map.add(mesh);
  }
  island(outline.neighbors, "#1d6761", 0.12);
  island(outline.indonesia, "#8fc56a", 0.32);

  const sea = new T.Mesh(new T.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.28 }));
  sea.receiveShadow = true;
  map.add(sea);

  const highest = Math.max(...options.pins.map((p) => p.price));
  let active = options.active;
  let hovered = "";
  const towers = options.pins.map((pin) => {
    const group = new T.Group();
    group.position.set(toX(pin.lon), 0.32, -toY(pin.lat));
    group.userData = { action: "pin", name: pin.name };
    const height = 0.5 + (pin.price / highest) * 2;
    const paint = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 });
    const body = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1, 20).translate(0, 0.5, 0), paint);
    const head = new T.Mesh(new T.SphereGeometry(0.19, 24, 16), paint);
    // Area klik lebih lebar dari menaranya supaya mudah disentuh di HP.
    const area = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, height + 0.4, 8).translate(0, height / 2, 0), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    body.castShadow = head.castShadow = true;
    group.add(body, head, area);
    map.add(group);
    return { pin, group, body, head, paint, height, now: 0.01 };
  });

  stage.onPick((hit, kind) => {
    const name: string = findAction(hit?.object)?.userData.name ?? "";
    hovered = name;
    stage.canvas.style.cursor = name ? "pointer" : "grab";
    if (name && kind === "click") options.onSelect(name);
  });

  const color = new T.Color();
  const point = new T.Vector3();
  const focus = new T.Vector3();
  stage.onFrame((dt, time) => {
    const ease = stage.calm ? 1 : 1 - Math.exp(-dt * 6);
    let current = towers[0];
    for (const t of towers) {
      const on = t.pin.name === active;
      if (on) current = t;
      t.now += (t.height - t.now) * ease;
      t.body.scale.y = t.now;
      t.head.position.y = t.now + (on ? Math.sin(time * 3) * 0.05 + 0.05 : 0);
      const size = on ? 1.6 : t.pin.name === hovered ? 1.35 : 1;
      t.head.scale.setScalar(t.head.scale.x + (size - t.head.scale.x) * ease);
      t.paint.color.lerp(color.set(on ? "#ff3d6e" : "#fff6e0"), ease);
    }
    // Di layar sempit peta tidak muat utuh, jadi kamera mengikuti destinasi terpilih.
    const narrow = stage.size.width / stage.size.height < 1.4;
    focus.set(narrow ? -current.group.position.x * 0.85 : 0, 0, 0);
    map.position.lerp(focus, ease * 0.6);
    current.head.getWorldPosition(point);
    point.y += 0.42;
    point.project(stage.camera);
    options.label.style.transform = `translate(-50%, -100%) translate(${((point.x + 1) / 2) * stage.size.width}px, ${((1 - point.y) / 2) * stage.size.height}px)`;
  });

  return { setActive(name: string) { active = name; }, dispose: stage.dispose };
}
