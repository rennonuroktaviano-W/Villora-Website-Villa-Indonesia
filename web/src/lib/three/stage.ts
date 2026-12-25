import * as T from "three";

export type StageOptions = {
  camera: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** Lebar dunia (dalam unit) yang harus selalu muat di layar. */
  fitWidth: (width: number) => number;
  yaw: number;
  /** Batas putaran ke kiri dan kanan. Kosong berarti bebas 360 derajat. */
  yawLimit?: number;
  /** Menggeser objek di layar, dalam pecahan lebar dan tinggi. */
  offset?: (width: number, height: number) => [number, number];
};

/** Kanvas 3D yang bisa diputar dan diklik, dan berhenti merender saat tidak terlihat. */
export function createStage(host: HTMLElement, options: StageOptions) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new T.Scene();
  const root = new T.Group();
  scene.add(root);
  const camera = new T.PerspectiveCamera(options.fov, 1, 0.1, 200);
  const target = new T.Vector3(...options.target);
  const direction = new T.Vector3(...options.camera).sub(target);
  const distance = direction.length();
  direction.normalize();

  const size = { width: 1, height: 1 };
  let zoom = 1;
  function resize() {
    size.width = host.clientWidth || 1;
    size.height = host.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    const visible = 2 * distance * Math.tan(T.MathUtils.degToRad(options.fov / 2)) * camera.aspect;
    zoom = Math.max(1, options.fitWidth(size.width) / visible);
    const [x, y] = options.offset?.(size.width, size.height) ?? [0, 0];
    camera.setViewOffset(size.width, size.height, -x * size.width, -y * size.height, size.width, size.height);
  }

  let drag = 0;
  let velocity = 0;
  let look = 0;
  let lookNow = 0;
  let pressed: { x: number; y: number; moved: boolean } | null = null;
  const pointer = new T.Vector2();
  const raycaster = new T.Raycaster();

  const pickListeners: ((hit: T.Intersection | null, kind: "hover" | "click") => void)[] = [];
  function pick(event: PointerEvent, kind: "hover" | "click") {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(root, true)[0] ?? null;
    pickListeners.forEach((f) => f(hit, kind));
  }
  const down = (e: PointerEvent) => { pressed = { x: e.clientX, y: e.clientY, moved: false }; velocity = 0; };
  const move = (e: PointerEvent) => {
    if (!pressed) {
      look = (e.clientX / innerWidth - 0.5) * 0.3;
      if (e.target === canvas) pick(e, "hover");
      return;
    }
    const dx = e.clientX - pressed.x;
    if (!pressed.moved && Math.abs(dx) < 5) return;
    if (!pressed.moved) canvas.setPointerCapture(e.pointerId);
    pressed.moved = true;
    velocity = dx * 0.006;
    drag += velocity;
    pressed.x = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (pressed && !pressed.moved && e.type === "pointerup" && e.target === canvas) pick(e, "click");
    pressed = null;
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  const frameListeners: ((dt: number, time: number) => void)[] = [];
  let last = 0;
  let time = 0;
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!calm) time += dt;
    if (!pressed) { drag += velocity; velocity *= Math.exp(-dt * 4); }
    if (options.yawLimit) drag = T.MathUtils.clamp(drag, -options.yawLimit, options.yawLimit);
    lookNow += ((calm ? 0 : look) - lookNow) * (1 - Math.exp(-dt * 4));
    root.rotation.y = options.yaw + drag + lookNow;
    frameListeners.forEach((f) => f(dt, time));
    camera.position.copy(target).addScaledVector(direction, distance * zoom);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  resize();
  const resizer = new ResizeObserver(resize);
  resizer.observe(host);
  const watcher = new IntersectionObserver(([entry]) => {
    last = performance.now();
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
  });
  watcher.observe(host);

  return {
    calm, scene, root, camera, canvas, target, size,
    onFrame: (f: (dt: number, time: number) => void) => { frameListeners.push(f); },
    onPick: (f: (hit: T.Intersection | null, kind: "hover" | "click") => void) => { pickListeners.push(f); },
    dispose() {
      renderer.setAnimationLoop(null);
      resizer.disconnect();
      watcher.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      disposeTree(scene);
      renderer.dispose();
      canvas.remove();
    },
  };
}

export function disposeTree(tree: T.Object3D) {
  tree.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      [o.material].flat().forEach((m: T.Material) => m.dispose());
    }
    if (o instanceof T.Light) o.dispose();
  });
}

/** Naik ke induk sampai ketemu objek yang punya aksi. */
export function findAction(object: T.Object3D | null | undefined): T.Object3D | null {
  for (let o = object; o; o = o.parent) if (o.userData.action) return o;
  return null;
}
