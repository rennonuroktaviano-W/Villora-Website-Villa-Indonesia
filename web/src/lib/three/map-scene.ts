import * as T from "three";
import outline from "@/data/indonesia.json";
import { createAssets } from "./assets";
import { createStage, findAction } from "./stage";

export type MapPin = { name: string; lon: number; lat: number; price: number };
type Options = { pins: MapPin[]; active: string; label: HTMLElement; onSelect: (name: string) => void };

// Wilayah citra satelit dan relief: 92 sampai 144 BT, 13 LS sampai 9 LU.
const WEST = 92, NORTH = 9, WIDE = 52, TALL = 22, SCALE = 0.42;
const toX = (lon: number) => (lon - 118) * SCALE;
const toZ = (lat: number) => -(lat + 2.4) * SCALE;
const PEAK = 0.62;

export async function mountMapScene(host: HTMLElement, options: Options) {
  const stage = createStage(host, { camera: [0, 12.4, 12.6], target: [0, 0, 0.25], fov: 32, fitWidth: () => 11.5, yaw: 0, yawLimit: 0.8 });
  const { scene, root, renderer, calm } = stage;
  const assets = createAssets(8);
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMappingExposure = 0.92;
  let satellite: T.Texture, bumps: T.Texture, relief: T.Texture, light: T.Texture;
  try {
    [satellite, bumps, relief, light] = await Promise.all([
      assets.texture("peta/satelit.webp", { color: true, repeat: false }), assets.texture("peta/normal.webp", { repeat: false }), assets.texture("peta/relief.png", { repeat: false }), assets.sky("langit/pagi.hdr"),
    ]);
  } catch (error) { stage.dispose(); throw error; }
  satellite.anisotropy = bumps.anisotropy = 8;
  const generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromEquirectangular(light).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.5;

  const sun = new T.DirectionalLight("#fff1d8", 4.6);
  sun.position.set(-9, 7.5, -4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -11.5, right: 11.5, top: 7, bottom: -7, near: 1, far: 26 });
  scene.add(sun);

  // Tinggi tanah dibaca dari gambar relief: 0 laut, 8 sampai 255 akar kuadrat ketinggian.
  const image = relief.image as HTMLImageElement;
  const paper = document.createElement("canvas");
  paper.width = image.width; paper.height = image.height;
  const ink = paper.getContext("2d", { willReadFrequently: true })!;
  ink.drawImage(image, 0, 0);
  const pixels = ink.getImageData(0, 0, paper.width, paper.height).data;
  const heightAt = (u: number, v: number) => {
    const x = T.MathUtils.clamp(u * paper.width - 0.5, 0, paper.width - 1.001), y = T.MathUtils.clamp(v * paper.height - 0.5, 0, paper.height - 1.001);
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    const at = (p: number, q: number) => { const g = pixels[(q * paper.width + p) * 4]; return g < 5 ? 0 : 0.055 + Math.max(0, (g - 8) / 247) ** 1.7 * PEAK; };
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };

  // Wilayah Indonesia ditandai supaya negara tetangga bisa diredupkan.
  const mark = document.createElement("canvas");
  mark.width = 1040; mark.height = 440;
  const pen = mark.getContext("2d")!;
  pen.fillStyle = pen.strokeStyle = "#fff";
  pen.lineWidth = 5; pen.lineJoin = "round"; pen.filter = "blur(1.5px)";
  for (const ring of outline.indonesia) {
    pen.beginPath();
    ring.forEach(([lon, lat]) => pen.lineTo(((lon - WEST) / WIDE) * mark.width, ((NORTH - lat) / TALL) * mark.height));
    pen.closePath(); pen.fill(); pen.stroke();
  }
  const mask = new T.CanvasTexture(mark);

  const cells = innerWidth < 700 ? [300, 127] : [480, 203];
  const ground = new T.PlaneGeometry(WIDE * SCALE, TALL * SCALE, cells[0], cells[1]).rotateX(-Math.PI / 2);
  const p = ground.attributes.position, uv = ground.attributes.uv;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(uv.getX(i), 1 - uv.getY(i)));
  ground.translate(0, 0, toZ(NORTH - TALL / 2));
  ground.computeVertexNormals();
  const now = { value: 0 };
  const noise = /* glsl */ `
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float cloud(vec2 p) {
      p += now * vec2(0.035, 0.012);
      float h = noise(p * 0.75) * 0.52 + noise(p * 1.9 + 7.0) * 0.26 + noise(p * 4.3 + now * 0.03) * 0.14 + noise(p * 9.0) * 0.08;
      return smoothstep(0.56, 0.86, h);
    }
    float rim(vec2 uv) { vec2 d = min(uv, 1.0 - uv) * vec2(${(WIDE / TALL).toFixed(2)}, 1.0); return smoothstep(0.0, 0.2, min(d.x, d.y)); }`;
  const paint = new T.MeshStandardMaterial({ map: satellite, normalMap: bumps, roughness: 1, transparent: true });
  paint.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { now, mask: { value: mask }, relief: { value: relief } });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPlace;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlace = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float now; uniform sampler2D mask; uniform sampler2D relief; varying vec3 vPlace;\n${noise}\nfloat land;`)
      .replace("#include <map_fragment>", /* glsl */ `#include <map_fragment>
        land = smoothstep(0.004, 0.02, texture2D(relief, vMapUv).r);
        float home = texture2D(mask, vMapUv).r;
        vec3 raw = diffuseColor.rgb;
        // Citra aslinya gelap; daratan dicerahkan dan laut dangkal dibuat lebih jernih.
        vec3 soil = pow(raw, vec3(0.8)) * vec3(1.75, 1.7, 1.45);
        float shoal = smoothstep(0.02, 0.24, raw.b);
        vec3 sea = mix(vec3(0.003, 0.028, 0.055), vec3(0.012, 0.2, 0.25), shoal * shoal);
        soil = mix(mix(vec3(dot(soil, vec3(0.33))), soil, 0.35) * 0.42, soil, home);
        diffuseColor.rgb = mix(sea, soil, land);
        diffuseColor.rgb *= 1.0 - 0.45 * cloud(vPlace.xz + vec2(0.55, 0.3));
        diffuseColor.a = rim(vMapUv);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.42, 0.95, land);")
      .replace("#include <normal_fragment_maps>", /* glsl */ `
        vec3 bump = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
        vec2 w = vPlace.xz * 9.0;
        vec2 wave = vec2(noise(w + now * 0.5) - noise(w + vec2(0.35, 0.0) + now * 0.5), noise(w.yx - now * 0.4) - noise(w.yx + vec2(0.0, 0.35) - now * 0.4));
        bump.xy = mix(wave * 0.28, bump.xy * 1.5, land);
        normal = normalize(tbn * vec3(bump.xy, bump.z));`);
  };
  const map = new T.Mesh(ground, paint);
  map.castShadow = map.receiveShadow = true;
  scene.add(map);

  const sky = new T.Mesh(new T.PlaneGeometry(WIDE * SCALE, TALL * SCALE).rotateX(-Math.PI / 2).translate(0, 1.05, toZ(NORTH - TALL / 2)), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { now },
    vertexShader: "varying vec2 vUv; varying vec3 vPlace; void main() { vUv = uv; vPlace = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float now; varying vec2 vUv; varying vec3 vPlace; ${noise}
      void main() { float c = cloud(vPlace.xz); float lit = clamp(0.5 + (c - cloud(vPlace.xz + vec2(-0.16, -0.08))) * 1.6, 0.0, 1.0);
        gl_FragColor = vec4(mix(vec3(0.66, 0.74, 0.8), vec3(1.0), 0.45 + 0.55 * lit), c * 0.72 * rim(vUv)); }`,
  }));
  sky.renderOrder = 3;
  scene.add(sky);

  const highest = Math.max(...options.pins.map((q) => q.price));
  let active = options.active;
  let hovered = "";
  const halo = new T.RingGeometry(0.13, 0.17, 40).rotateX(-Math.PI / 2);
  const towers = options.pins.map((pin) => {
    const group = new T.Group();
    group.position.set(toX(pin.lon), heightAt((pin.lon - WEST) / WIDE, (NORTH - pin.lat) / TALL), toZ(pin.lat));
    group.userData = { action: "pin", name: pin.name };
    const height = 0.45 + (pin.price / highest) * 1.75;
    const paintPin = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.28, metalness: 0.1 });
    const body = new T.Mesh(new T.CylinderGeometry(0.026, 0.05, 1, 20).translate(0, 0.5, 0), paintPin);
    const head = new T.Mesh(new T.SphereGeometry(0.13, 32, 20), paintPin);
    const ring = new T.Mesh(halo, new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false }));
    ring.position.y = 0.03;
    // Area klik lebih lebar dari menaranya supaya mudah disentuh di HP.
    const area = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, height + 0.4, 8).translate(0, height / 2, 0), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    body.castShadow = head.castShadow = true;
    group.add(body, head, ring, area);
    root.add(group);
    return { pin, group, body, head, ring, paint: paintPin, height, now: 0.01 };
  });

  stage.onPick((hit, kind) => {
    const name: string = findAction(hit?.object)?.userData.name ?? "";
    hovered = name;
    stage.canvas.style.cursor = name ? "pointer" : "grab";
    if (name && kind === "click") options.onSelect(name);
  });

  const color = new T.Color(), point = new T.Vector3(), focus = new T.Vector3();
  stage.onFrame((dt, time) => {
    now.value = time;
    const ease = calm ? 1 : 1 - Math.exp(-dt * 6), glide = calm ? 1 : 1 - Math.exp(-dt * 2.2);
    let current = towers[0];
    let moving = false;
    for (const t of towers) {
      const on = t.pin.name === active;
      if (on) current = t;
      if (Math.abs(t.height - t.now) > 0.002) moving = true;
      t.now += (t.height - t.now) * ease;
      t.body.scale.y = t.now;
      t.head.position.y = t.now;
      const size = on ? 1.5 : t.pin.name === hovered ? 1.3 : 1;
      if (Math.abs(size - t.head.scale.x) > 0.005) moving = true;
      t.head.scale.setScalar(t.head.scale.x + (size - t.head.scale.x) * ease);
      t.paint.color.lerp(color.set(on ? "#e8275a" : "#ffffff"), ease);
      const pulse = on ? (time * 0.6) % 1 : 0;
      t.ring.scale.setScalar(1 + pulse * 2.6);
      (t.ring.material as T.MeshBasicMaterial).opacity = on ? 1 - pulse : 0.55;
    }
    if (moving) renderer.shadowMap.needsUpdate = true;
    // Kamera mendekat ke destinasi terpilih. Di layar sempit peta tidak muat utuh, jadi kamera mengikutinya.
    const narrow = stage.size.width / stage.size.height < 1.4, at = current.group.position;
    focus.set(at.x * (narrow ? 0.9 : 0.3), 0, 0.25 + at.z * (narrow ? 0.4 : 0.22));
    stage.target.lerp(focus, glide);
    stage.view.near += ((narrow ? 0.9 : 0.86) - stage.view.near) * glide;
    current.head.getWorldPosition(point);
    point.y += 0.32;
    point.project(stage.camera);
    options.label.style.transform = `translate(-50%, -100%) translate(${((point.x + 1) / 2) * stage.size.width}px, ${((1 - point.y) / 2) * stage.size.height}px)`;
  });

  return {
    setActive(name: string) { active = name; },
    dispose() {
      generator.dispose(); environment.dispose(); mask.dispose(); halo.dispose();
      void assets.dispose();
      stage.dispose();
    },
  };
}
