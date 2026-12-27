import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Size = 'std' | 'hero' | 'cube';
export type Crate = {
  id: string; label: string[]; color: string; ink: string; size: Size;
  pos: [number, number, number]; rot: [number, number, number];
};
/** When `lift` is picked up, `id` falls by `by` design px (and may roll). */
export type Drop = { lift: string; id: string; by: number; rz?: number; rx?: number };
export type Rect = { left: number; top: number; width: number; height: number };
type Els = { stage: HTMLElement; canvas: HTMLCanvasElement; word: HTMLElement; wordText: HTMLElement; pill: HTMLElement };

const SIZES = { std: [252, 104, 104], hero: [430, 158, 140], cube: [142, 96, 112] } as const;
const T = 4, F = 7, INSIDE = '#1a1d2b', STEEL = '#e4e1dc', REST = 118;
const PITCH = THREE.MathUtils.degToRad(8), TAN = Math.tan(THREE.MathUtils.degToRad(10));
const inQuad = (t: number) => t * t;
const outQuad = (t: number) => 1 - (1 - t) ** 2;
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const linear = (t: number) => t;

type Box = {
  def: Crate; group: THREE.Group; doors: THREE.Group[]; label: THREE.MeshBasicMaterial;
  L: number; H: number; D: number; home: THREE.Vector3; homeQ: THREE.Quaternion;
};

export function createDepot(els: Els, crates: Crate[], drops: Drop[], reduce: boolean, onCard: (id: string | null, rect?: Rect) => void, onFocus: (top: number, bottom: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas: els.canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 10000);
  scene.add(new THREE.AmbientLight('#ffffff', 2.2), new THREE.HemisphereLight('#ffffff', '#d27a5e', 0.22));
  const key = new THREE.DirectionalLight('#fffaf4', 0.78);
  key.castShadow = true;
  Object.assign(key.shadow, { radius: 6, bias: -0.0006, normalBias: 0.6 });
  key.shadow.mapSize.set(2048, 2048);
  const fill = new THREE.DirectionalLight('#ffe6d8', 0.35);
  scene.add(key, key.target, fill, fill.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3200, 900), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -742;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------- materials ---------- */
  const map = document.createElement('canvas');
  map.width = 64; map.height = 4;
  const mc = map.getContext('2d')!;
  for (let x = 0; x < 64; x++) {
    const nx = Math.cos((x / 64) * Math.PI * 2) * 0.62;
    const nz = Math.sqrt(1 - nx * nx);
    mc.fillStyle = `rgb(${Math.round((nx * 0.5 + 0.5) * 255)},128,${Math.round((nz * 0.5 + 0.5) * 255)})`;
    mc.fillRect(x, 0, 1, 4);
  }
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  const ridged = (color: string, length: number, turned = false) => {
    const n = Math.max(1, Math.round(length / 10));
    const id = `${color}/${n}/${turned}`;
    let m = cache.get(id);
    if (!m) {
      const t = new THREE.CanvasTexture(map);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.center.set(0.5, 0.5);
      if (turned) t.rotation = Math.PI / 2;
      t.repeat.set(n, 1);
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, normalMap: t, normalScale: new THREE.Vector2(0.55, 0.55) });
      cache.set(id, m);
    }
    return m;
  };
  const plain = (color: THREE.ColorRepresentation, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const labelTexture = (lines: string[], ink: string, w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round((1024 * h) / w);
    const g = c.getContext('2d')!;
    let size = c.height * (lines.length > 1 ? 0.27 : 0.3);
    const set = () => { g.font = `900 ${size}px "Archivo X", sans-serif`; };
    set();
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > c.width * 0.82) { size *= (c.width * 0.82) / widest; set(); }
    g.fillStyle = ink;
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, c.width * 0.075, c.height / 2 + (i - (lines.length - 1) / 2) * size * 0.9));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  /* ---------- containers ---------- */
  const boxes: Box[] = crates.map((def) => {
    const [L, H, D] = SIZES[def.size];
    const group = new THREE.Group();
    group.userData.id = def.id;
    scene.add(group);
    const c = def.color;
    // Face order: +x, -x, +y, -y, +z, -z. `inner` marks the faces that look into the box.
    const faces = (w: number, d: number, inner: number) => [d, d, w, w, w, w].map((len, i) => ridged(inner === i ? INSIDE : c, len, i === 2 || i === 3));
    const wall = (w: number, h: number, d: number, x: number, y: number, z: number, inner: number) => mesh(new THREE.BoxGeometry(w, h, d), faces(w, d, inner), x, y, z, group);
    wall(L, H, T, 0, 0, -D / 2 + T / 2, 4);
    wall(L, T, D, 0, H / 2 - T / 2, 0, 3);
    wall(L, T, D, 0, -H / 2 + T / 2, 0, 2);
    wall(T, H, D, -L / 2 + T / 2, 0, 0, 0);
    wall(T, H, D, L / 2 - T / 2, 0, 0, 1);

    const bar = plain(new THREE.Color(c).multiplyScalar(0.9), 0.45);
    const x0 = L / 2 - F / 2 + 0.5, y0 = H / 2 - F / 2 + 0.5, z0 = D / 2 - F / 2 + 0.5;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      mesh(new THREE.BoxGeometry(F, H + 1, F), bar, a * x0, 0, b * z0, group);
      mesh(new THREE.BoxGeometry(L + 1, F, F), bar, 0, a * y0, b * z0, group);
      mesh(new THREE.BoxGeometry(F, F, D + 1), bar, a * x0, b * y0, 0, group);
    }

    const dw = L / 2 - F, dh = H - 2 * F;
    const rod = plain('#d8d3cb', 0.4, 0.1);
    const doors = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * dw, 0, D / 2 - F / 2);
      group.add(pivot);
      const panel = mesh(new THREE.BoxGeometry(dw, dh, T), faces(dw, T, 5), (-side * dw) / 2, 0, 0, pivot);
      for (const at of [0.32, 0.72]) mesh(new THREE.CylinderGeometry(1.4, 1.4, dh * 0.92, 8), rod, (at - 0.5) * dw, 0, -T / 2 - 1.4, panel);
      return pivot;
    });

    const label = new THREE.MeshBasicMaterial({ map: labelTexture(def.label, def.ink, L - 2 * F, dh), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(L - 2 * F, dh), label);
    plate.position.z = D / 2 - F / 2 + T / 2 + 2.2;
    group.add(plate);

    const [px, py, pz] = def.pos;
    const home = new THREE.Vector3(px, -py, pz);
    const homeQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...def.rot));
    group.position.copy(home);
    group.quaternion.copy(homeQ);
    return { def, group, doors, label, L, H, D, home, homeQ };
  });
  const byId = (id: string) => boxes.find((b) => b.def.id === id)!;

  /* ---------- crane ---------- */
  const steel = plain(STEEL, 0.38, 0.1);
  const rail = mesh(new THREE.CylinderGeometry(6.5, 6.5, 9000, 16), steel);
  rail.rotation.z = Math.PI / 2;
  const bolts = new THREE.InstancedMesh(new THREE.SphereGeometry(2.2, 8, 8), plain('#9b968f'), 140);
  scene.add(bolts);
  const trolley = new THREE.Group();
  scene.add(trolley);
  mesh(new RoundedBoxGeometry(62, 30, 30, 3, 7), steel, 0, 0, 0, trolley);
  for (const x of [-17, 17]) mesh(new THREE.CylinderGeometry(6, 6, 34, 16), steel, x, 9, 0, trolley).rotation.x = Math.PI / 2;
  mesh(new RoundedBoxGeometry(22, 16, 20, 2, 4), steel, 0, -22, 0, trolley);
  const cable = mesh(new THREE.CylinderGeometry(2.4, 2.4, 1, 8), plain('#d9d6d0'));
  const spreader = new THREE.Group();
  scene.add(spreader);
  mesh(new RoundedBoxGeometry(58, 22, 30, 3, 6), steel, 0, -13, 0, spreader);
  mesh(new THREE.CylinderGeometry(7, 7, 10, 16), steel, 0, 0, 0, spreader);
  mesh(new THREE.BoxGeometry(90, 6, 10), steel, 0, -20, 0, spreader);

  /* ---------- layout ---------- */
  let W = 0, H = 0, k = 1, tx = 0, ty = 0, railY = 0, portrait = false, pileTop = 0;
  let trolleyX = 720, cableLen = REST;
  const toWorld = (sx: number, sy: number) => new THREE.Vector2((sx - tx) / k, -(sy - ty) / k);

  const placeCrane = () => {
    trolley.position.set(trolleyX, railY - 6, 6);
    const top = railY - 31;
    cable.scale.y = Math.max(1, cableLen);
    cable.position.set(trolleyX, top - cableLen / 2, 6);
    spreader.position.set(trolleyX, top - cableLen, 6);
  };
  /** Cable length that puts the spreader's underside on a world height. */
  const reach = (y: number) => railY - 31 - (y + 23);

  const fitWord = (baseGap: number) => {
    const g = document.createElement('canvas').getContext('2d')!;
    g.font = '900 100px "Archivo X", sans-serif';
    const text = els.wordText.textContent!;
    const m = g.measureText(text);
    const fs = (100 * W * 1.005) / (m.width - text.length * 3.5);
    const fA = (m.fontBoundingBoxAscent * fs) / 100, fD = (m.fontBoundingBoxDescent * fs) / 100;
    els.wordText.style.fontSize = `${fs}px`;
    els.wordText.style.marginLeft = `${-W * 0.004}px`;
    // measured again in the DOM, so the word fills the width exactly
    const real = els.wordText.getBoundingClientRect().width;
    const size = (fs * W * 1.005) / real;
    els.wordText.style.fontSize = `${size}px`;
    els.word.style.bottom = `${baseGap - ((size - ((fA + fD) * size) / fs) / 2 + (fD * size) / fs)}px`;
    return H - baseGap - (m.actualBoundingBoxAscent * size) / 100;
  };

  const layout = () => {
    W = els.stage.clientWidth; H = els.stage.clientHeight;
    if (!W || !H) return;
    portrait = W / H < 1.05;
    els.stage.classList.toggle('portrait', portrait);
    let n: number;
    if (portrait) {
      n = Math.min(1, Math.max(0.62, W / 560));
      k = W / 1130;
      const wordTop = fitWord(34 * n);
      tx = W / 2 - 768 * k;
      ty = wordTop - 716 * k;
    } else {
      k = Math.min(W / 1440, H / 900);
      n = Math.max(0.62, k);
      tx = (W - 1440 * k) / 2;
      ty = H - 900 * k;
      fitWord(35 * k);
    }
    const railS = Math.max(30 * k, 30 * n);
    els.stage.style.setProperty('--n', `${n}px`);
    els.stage.style.setProperty('--rail', `${railS}px`);
    railY = toWorld(0, railS).y;

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    const c = toWorld(W / 2, H / 2);
    const dist = H / k / 2 / TAN;
    camera.aspect = W / H;
    camera.near = 0.3 * dist; camera.far = 3 * dist;
    camera.position.set(c.x, c.y + Math.sin(PITCH) * dist, Math.cos(PITCH) * dist);
    camera.lookAt(c.x, c.y, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    key.position.set(c.x - 500, c.y + 1500, 1100); key.target.position.set(c.x, c.y, 0);
    fill.position.set(c.x + 900, c.y + 200, 900); fill.target.position.set(c.x, c.y, 0);
    const s = (Math.max(W, H) / k) * 0.75;
    Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 100, far: 6000 });
    key.shadow.camera.updateProjectionMatrix();

    rail.position.set(c.x, railY, -10);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 140; i++) bolts.setMatrixAt(i, m.makeTranslation(c.x + (i - 70) * 72, railY, -3.5));
    bolts.instanceMatrix.needsUpdate = true;

    pileTop = Math.max(...boxes.map((b) => b.def.pos[1] * -1 + b.H / 2));
  };

  /** Where the picked container hangs, and how large it gets. */
  const hang = (b: Box) => {
    const c = toWorld(W / 2, H / 2);
    let fitW: number, fitH: number, y: number;
    if (!portrait) {
      const body = Math.max(218 * k, Math.min(170, H * 0.42)) / k;
      fitH = body; fitW = 2.5 * body;
      y = railY - 48 * Math.min(1, body / 218) - body / 2;
    } else {
      const top = railY - 40, bottom = pileTop + 30;
      const gap = Math.max(60, top - bottom);
      fitW = (W * (W < 360 ? 0.93 : 0.86)) / k;
      fitH = Math.min(0.62 * fitW, gap * 0.8);
      y = (top + bottom) / 2 + 10;
    }
    return { pos: new THREE.Vector3(c.x, y, 70), s: Math.min(fitW / b.L, fitH / b.H) };
  };

  /* ---------- tweens and rendering ---------- */
  let dead = false, visible = true, queued = 0;
  const running = new Set<(now: number) => void>();
  const render = () => { queued = 0; if (!dead) renderer.render(scene, camera); };
  const invalidate = () => { if (!queued && !running.size) queued = requestAnimationFrame(render); };
  let loop = 0;
  const frame = (now: number) => {
    running.forEach((step) => step(now));
    if (visible) renderer.render(scene, camera);
    loop = running.size && !dead ? requestAnimationFrame(frame) : 0;
  };
  const tween = (seconds: number, ease: (t: number) => number, apply: (v: number, t: number) => void) =>
    new Promise<void>((done) => {
      if (reduce || seconds <= 0) { apply(ease(1), 1); invalidate(); done(); return; }
      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / (seconds * 1000));
        apply(ease(t), t);
        if (t === 1) { running.delete(step); done(); }
      };
      running.add(step);
      loop ||= requestAnimationFrame(frame);
    });
  const wait = (seconds: number) => tween(seconds, linear, () => {});

  /* ---------- the choreography ---------- */
  let open: Box | null = null;
  let busy = false;
  let next: string | null = null;
  let lifted: { box: Box; y: number; q: THREE.Quaternion }[] = [];
  const attach = (b: Box) => b.group.position.clone().add(new THREE.Vector3(0, (b.H / 2) * b.group.scale.y, 0).applyQuaternion(b.group.quaternion));
  const follow = (b: Box) => { const p = attach(b); trolleyX = p.x; cableLen = reach(p.y); placeCrane(); };
  const setShadow = (b: Box, on: boolean) => b.group.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = on; });
  const doorsAt = (b: Box, a: number) => {
    const theta = THREE.MathUtils.degToRad(portrait ? 98 : 122);
    b.doors[0].rotation.y = -theta * a;
    b.doors[1].rotation.y = theta * a;
    b.label.opacity = Math.max(0, 1 - 8 * a);
  };

  const showCard = (b: Box) => {
    b.group.updateMatrixWorld(true);
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
      const v = new THREE.Vector3(x * (b.L / 2 - F), y * (b.H / 2 - F), -b.D / 2 + T).applyMatrix4(b.group.matrixWorld).project(camera);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    });
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const rect = { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    onCard(b.def.id, rect);
    const pill = els.pill.getBoundingClientRect(), stage = els.stage.getBoundingClientRect();
    const hit = rect.top - 24 < pill.bottom - stage.top && rect.left + rect.width * 1.22 > pill.left - stage.left;
    els.pill.style.opacity = hit ? '0' : '1';
  };

  const settle = (id: string) => {
    lifted = drops.filter((d) => d.lift === id).map((d) => {
      const box = byId(d.id);
      return { box, y: box.group.position.y, q: box.group.quaternion.clone(), d };
    }).map(({ box, y, q, d }) => {
      const e = new THREE.Euler(box.def.rot[0] + (d.rx ?? 0), box.def.rot[1], box.def.rot[2] + (d.rz ?? 0));
      const to = new THREE.Quaternion().setFromEuler(e);
      void wait(0.12)
        .then(() => tween(0.38, inQuad, (v) => { box.group.position.y = y - d.by * v; box.group.quaternion.slerpQuaternions(q, to, v); }))
        .then(() => tween(0.18, linear, (t) => { box.group.position.y = y - d.by + Math.sin(Math.PI * t) * 4; }));
      return { box, y, q };
    });
  };
  const restore = () => Promise.all(lifted.map(({ box, y, q }) => {
    let from = 0, fromQ = new THREE.Quaternion();
    return wait(0.24).then(() => {
      from = box.group.position.y; fromQ = box.group.quaternion.clone();
      return tween(0.3, outQuad, (v) => { box.group.position.y = from + (y - from) * v; box.group.quaternion.slerpQuaternions(fromQ, q, v); });
    });
  }));

  /** Tells the page where the container is going to hang (px within the stage), so it can scroll there. */
  const focus = (b: Box) => {
    const t = hang(b);
    const y = (dy: number) => ((1 - t.pos.clone().setY(t.pos.y + dy).project(camera).y) / 2) * H;
    const half = (b.H * t.s) / 2;
    onFocus(y(half), y(-half));
  };

  const pickUp = async (b: Box) => {
    focus(b);
    const home = attach(b), x = trolleyX, len = cableLen;
    await tween(0.22 + Math.abs(home.x - x) / 2600, inOutCubic, (v) => { trolleyX = x + (home.x - x) * v; placeCrane(); });
    await tween(0.36, outQuad, (v) => { cableLen = len + (reach(home.y) - len) * v; placeCrane(); });
    await wait(0.08);
    setShadow(b, false);
    settle(b.def.id);
    const target = hang(b), flat = new THREE.Quaternion();
    await tween(0.55, outQuad, (v) => {
      b.group.position.lerpVectors(b.home, target.pos, v);
      b.group.quaternion.slerpQuaternions(b.homeQ, flat, v);
      b.group.scale.setScalar(1 + (target.s - 1) * v);
      follow(b);
    });
    await tween(0.7, linear, (t) => { b.group.rotation.set(0, 0, 0.03 * Math.sin(3 * Math.PI * t) * (1 - t)); follow(b); });
    await wait(0.05);
    showCard(b);
    await tween(0.42, outCubic, (v) => doorsAt(b, v));
    open = b;
  };

  const close = async () => {
    const b = open!;
    open = null;
    onCard(null);
    els.pill.style.opacity = '1';
    await tween(0.17, inQuad, (v) => doorsAt(b, 1 - v));
    await wait(0.06);
    const from = b.group.position.clone(), q = b.group.quaternion.clone(), s = b.group.scale.x;
    const back = restore();
    await tween(0.42, inOutQuad, (v) => {
      b.group.position.lerpVectors(from, b.home, v);
      b.group.quaternion.slerpQuaternions(q, b.homeQ, v);
      b.group.scale.setScalar(s + (1 - s) * v);
      follow(b);
    });
    await tween(0.2, linear, (t) => { b.group.position.y = b.home.y + Math.sin(Math.PI * t) * (1 - t) * 5; });
    setShadow(b, true);
    const len = cableLen;
    await tween(0.3, outQuad, (v) => { cableLen = len + (REST - len) * v; placeCrane(); });
    await back;
  };

  const pick = async (id: string) => {
    if (busy) { next = id; return; }
    busy = true;
    try {
      const same = open?.def.id === id;
      if (open) await close();
      if (!same) await pickUp(byId(id));
    } finally {
      busy = false;
      invalidate();
      const queuedPick = next;
      next = null;
      if (queuedPick && !dead) void pick(queuedPick);
    }
  };

  /* ---------- input and lifecycle ---------- */
  const ray = new THREE.Raycaster();
  const hitId = (e: MouseEvent) => {
    const r = els.canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    let o: THREE.Object3D | null = ray.intersectObjects(boxes.map((b) => b.group), true)[0]?.object ?? null;
    while (o && !o.userData.id) o = o.parent;
    return o?.userData.id as string | undefined;
  };
  const onClick = (e: MouseEvent) => { const id = hitId(e); if (id) void pick(id); };
  const onMove = (e: MouseEvent) => { els.canvas.style.cursor = hitId(e) ? 'pointer' : 'default'; };
  els.canvas.addEventListener('click', onClick);
  els.canvas.addEventListener('mousemove', onMove);

  const refresh = () => {
    layout();
    if (open) {
      const target = hang(open);
      open.group.position.copy(target.pos);
      open.group.scale.setScalar(target.s);
      doorsAt(open, 1);
      follow(open);
      showCard(open);
    } else if (!busy) placeCrane();
    if (visible) renderer.render(scene, camera);
  };
  const resize = new ResizeObserver(refresh);
  resize.observe(els.stage);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) invalidate(); });
  seen.observe(els.stage);
  layout();
  placeCrane();
  renderer.render(scene, camera);

  return {
    pick,
    dispose() {
      dead = true;
      cancelAnimationFrame(loop); cancelAnimationFrame(queued);
      running.clear();
      resize.disconnect(); seen.disconnect();
      els.canvas.removeEventListener('click', onClick);
      els.canvas.removeEventListener('mousemove', onMove);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) { (m as THREE.MeshStandardMaterial).map?.dispose(); (m as THREE.MeshStandardMaterial).normalMap?.dispose(); m.dispose(); }
      });
      renderer.dispose();
    },
  };
}
