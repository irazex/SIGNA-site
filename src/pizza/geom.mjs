// Shared geometry for the Signa pizza story: used by the raster layers and by the live SVG.
let seed = 20261209;
export const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
export const R2 = (a, b) => a + (b - a) * rnd();
export const f = (n) => +n.toFixed(1);
export const pol = (r, deg) => [500 + r * Math.cos((deg * Math.PI) / 180), 500 + r * Math.sin((deg * Math.PI) / 180)];

export function spiral(b, th0, th1, step = 0.14) {
  let d = '';
  for (let th = th0; th <= th1; th += step) {
    const r = b * th;
    d += (d ? 'L' : 'M') + Math.round(500 + r * Math.cos(th)) + ' ' + Math.round(500 + r * Math.sin(th));
  }
  return d;
}

// Smooth closed blob around 0,0
export function blob(rad, n = 9, jitter = 0.2, squash = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = rad * (1 + R2(-jitter, jitter));
    pts.push([r * Math.cos(a), r * Math.sin(a) * squash]);
  }
  let d = `M${Math.round(pts[0][0])} ${Math.round(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${Math.round(c1[0])} ${Math.round(c1[1])} ${Math.round(c2[0])} ${Math.round(c2[1])} ${Math.round(p2[0])} ${Math.round(p2[1])}`;
  }
  return d + 'Z';
}

export const SPIRAL = spiral(11.9, 0.9, 24.4);

// Mozzarella: 5 on the outer ring, 3 near the middle.
const cheeseSpots = [
  [205, 18, 62], [215, 92, 66], [200, 163, 58], [212, 238, 64], [208, 312, 60],
  [78, 55, 54], [92, 200, 50], [70, 318, 46],
];
export const CHEESE = cheeseSpots.map(([r, a, size], i) => {
  const [x, y] = pol(r, a);
  return {
    i, x: Math.round(x), y: Math.round(y), size, rot: Math.round(R2(0, 360)),
    raw: blob(size, 8, 0.16, R2(0.78, 0.95)),
    melted: blob(size * 1.18, 10, 0.26, R2(0.8, 1)),
    // where it flies in from (stage units)
    fx: Math.round(Math.cos((a * Math.PI) / 180) * 380 + R2(-120, 120)),
    fy: Math.round(-520 - R2(0, 260)),
  };
});

// Basil leaves: x, y, rotation, scale
const basilSpots = [
  [455, 395, -35, 1.0], [612, 468, 48, 0.86], [395, 590, 100, 0.92],
  [560, 640, -110, 1.05], [690, 330, 15, 0.74], [312, 428, 150, 0.7],
];
export const BASIL = basilSpots.map(([x, y, rot, s], i) => ({
  i, x, y, rot, s,
  fx: Math.round((x - 500) * 1.6 + R2(-160, 160)),
  fy: Math.round(-560 - R2(0, 240)),
  spin: Math.round(R2(-220, 220)),
}));
export const LEAF = 'M0 -64C30 -46 42 -8 30 26C22 46 10 58 0 66C-10 58 -22 46 -30 26C-42 -8 -30 -46 0 -64Z';

// Olive oil drizzle: a loose zigzag across the pie
export const OIL = (() => {
  // a loose hand-poured loop, not a zigzag
  let d = '';
  for (let i = 0; i <= 150; i++) {
    const u = i / 150, th = 0.5 + u * 10.2;
    const r = 60 + u * 215 + 26 * Math.sin(th * 2.7);
    d += (d ? 'L' : 'M') + Math.round(500 + r * Math.cos(th)) + ' ' + Math.round(500 + r * Math.sin(th) * 0.94);
  }
  return d;
})();

export function speckles(n, rMin, rMax, sMin, sMax) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = pol(R2(rMin, rMax), R2(0, 360));
    out.push({ x: Math.round(x), y: Math.round(y), r: f(R2(sMin, sMax)), o: f(R2(0.35, 0.95)) });
  }
  return out;
}
