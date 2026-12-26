export const KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'open'] as const;
export type Key = (typeof KEYS)[number];
export type Pose = Record<Key, number>;

const STIFF: Pose = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 };
const DAMP: Pose = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 };

export function spring(p: Pose, v: Pose, target: Pose, dt: number) {
  const h = dt / 4;
  for (let step = 0; step < 4; step++) {
    for (const k of KEYS) {
      v[k] += (STIFF[k] * (target[k] - p[k]) - DAMP[k] * v[k]) * h;
      p[k] += v[k] * h;
    }
  }
}

/** A rounded rectangle (superellipse) sampled by arc length, so books sit evenly on it. */
export function ring(rx: number, ry: number) {
  const pts: [number, number, number][] = [];
  let length = 0;
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** 0.5 * rx;
    const y = Math.sign(s) * Math.abs(s) ** 0.5 * ry;
    if (i) length += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    pts.push([x, y, length]);
  }
  return (u: number): [number, number] => {
    const want = (((u % 1) + 1) % 1) * length;
    let lo = 0, hi = 720;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid][2] < want) lo = mid; else hi = mid; }
    const t = (want - pts[lo][2]) / (pts[hi][2] - pts[lo][2] || 1);
    return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
  };
}
