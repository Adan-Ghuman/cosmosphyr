/** Particle targets. Every shape is authored around a unit sphere. */

type V3 = [number, number, number];

const rand = Math.random;
const TAU = Math.PI * 2;

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(TAU * rand());
}

function onSphere(): V3 {
  const z = rand() * 2 - 1;
  const a = rand() * TAU;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), z, r * Math.sin(a)];
}

function build(count: number, next: (i: number) => V3) {
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) data.set(next(i), i * 3);
  return data;
}

const along = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

const galaxy = (count: number) =>
  build(count, () => {
    if (rand() < 0.2) {
      return [gauss() * 0.32, gauss() * 0.2, gauss() * 0.32];
    }
    const r = 0.25 + Math.pow(rand(), 0.75) * 3.6;
    const arm = Math.floor(rand() * 3) * (TAU / 3);
    const angle = arm + Math.log(r + 0.35) * 2.5 + gauss() * 0.24;
    const thickness = 0.12 * Math.exp(-r * 0.25);
    return [Math.cos(angle) * r, gauss() * thickness, Math.sin(angle) * r];
  });

const sphere = (count: number) =>
  build(count, (i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });

/** AI: a layered network with signals travelling along its edges. */
const network = (count: number) => {
  const layers = [3, 5, 6, 5, 2].map((size, layer, all) =>
    Array.from({ length: size }, (_, i): V3 => {
      const x = (layer / (all.length - 1) - 0.5) * 2.9;
      const y = size === 1 ? 0 : (i / (size - 1) - 0.5) * (0.62 + size * 0.27);
      return [x, y, Math.sin(i * 2.4 + layer * 1.7) * 0.42];
    }),
  );
  const nodes = layers.flat();
  const edges: [V3, V3][] = [];
  for (let l = 0; l < layers.length - 1; l += 1) {
    for (const a of layers[l]) for (const b of layers[l + 1]) edges.push([a, b]);
  }
  return build(count, () => {
    if (rand() < 0.4) {
      const n = nodes[Math.floor(rand() * nodes.length)];
      const s = onSphere();
      return [n[0] + s[0] * 0.095, n[1] + s[1] * 0.095, n[2] + s[2] * 0.095];
    }
    const [a, b] = edges[Math.floor(rand() * edges.length)];
    return along(a, b, rand());
  });
};

/** Data: a bar chart with its trend line rising above it. */
const chart = (count: number) => {
  const heights = [0.42, 0.7, 0.56, 0.98, 0.86, 1.3, 1.62];
  const floor = -0.88;
  const half = 0.13;
  const at = (i: number) => (i / (heights.length - 1) - 0.5) * 2.5;
  const points = heights.map((h, i): V3 => [at(i), floor + h + 0.24, 0]);
  const area = heights.reduce((sum, h) => sum + h + 0.35, 0);
  return build(count, () => {
    const kind = rand();
    if (kind < 0.07) return [(rand() - 0.5) * 3, floor - 0.03, (rand() - 0.5) * 0.5];
    if (kind < 0.2) {
      const i = Math.floor(rand() * (points.length - 1));
      return along(points[i], points[i + 1], rand());
    }
    if (kind < 0.32) {
      const n = points[Math.floor(rand() * points.length)];
      const s = onSphere();
      return [n[0] + s[0] * 0.065, n[1] + s[1] * 0.065, n[2] + s[2] * 0.065];
    }
    let pick = rand() * area;
    const i = Math.max(0, heights.findIndex((h) => (pick -= h + 0.35) <= 0));
    const h = heights[i];
    const side = () => (rand() < 0.5 ? -half : half);
    /* Mostly edges, with a light fill so the bars read as solid. */
    if (rand() < 0.4) return [at(i) + (rand() * 2 - 1) * half, floor + rand() * h, side()];
    if (rand() < 0.62) return [at(i) + side(), floor + rand() * h, side()];
    const top = rand() < 0.7 ? h : 0;
    return rand() < 0.5
      ? [at(i) + (rand() * 2 - 1) * half, floor + top, side()]
      : [at(i) + side(), floor + top, (rand() * 2 - 1) * half];
  });
};

/** Software: eight modules, one still being slotted into place. */
const lattice = (count: number) => {
  const cubes: V3[] = [];
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const lifted = x === 1 && y === 1 && z === 1;
        cubes.push([x * 0.47, y * 0.47 - 0.12 + (lifted ? 0.5 : 0), z * 0.47]);
      }
  const h = 0.39;
  return build(count, () => {
    const c = cubes[Math.floor(rand() * cubes.length)];
    const axis = Math.floor(rand() * 3);
    const face = rand() < 0.22;
    const p: V3 = [rand() < 0.5 ? -h : h, rand() < 0.5 ? -h : h, rand() < 0.5 ? -h : h];
    p[axis] = (rand() * 2 - 1) * h;
    if (face) p[(axis + 1) % 3] = (rand() * 2 - 1) * h;
    return [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
  });
};

/** Web and mobile: a browser window with a phone in front of it. */
const screens = (count: number) => {
  type Rect = { x: number; y: number; w: number; h: number; z: number; fill: boolean; weight: number };
  const rects: Rect[] = [
    { x: -0.2, y: 0.05, w: 2.7, h: 1.8, z: -0.25, fill: false, weight: 22 },
    { x: -0.2, y: 0.76, w: 2.7, h: 0.004, z: -0.25, fill: true, weight: 6 },
    { x: -1.4, y: 0.86, w: 0.05, h: 0.05, z: -0.25, fill: true, weight: 1.2 },
    { x: -1.28, y: 0.86, w: 0.05, h: 0.05, z: -0.25, fill: true, weight: 1.2 },
    { x: -1.16, y: 0.86, w: 0.05, h: 0.05, z: -0.25, fill: true, weight: 1.2 },
    { x: -0.85, y: 0.3, w: 1.05, h: 0.62, z: -0.25, fill: true, weight: 15 },
    { x: 0.3, y: 0.5, w: 0.9, h: 0.07, z: -0.25, fill: true, weight: 3 },
    { x: 0.2, y: 0.3, w: 0.7, h: 0.05, z: -0.25, fill: true, weight: 2.4 },
    { x: 0.25, y: 0.15, w: 0.8, h: 0.05, z: -0.25, fill: true, weight: 2.4 },
    { x: -1.08, y: -0.42, w: 0.6, h: 0.5, z: -0.25, fill: false, weight: 6 },
    { x: -0.36, y: -0.42, w: 0.6, h: 0.5, z: -0.25, fill: false, weight: 6 },
    { x: 1.1, y: -0.28, w: 0.72, h: 1.42, z: 0.4, fill: false, weight: 15 },
    { x: 1.1, y: 0.34, w: 0.2, h: 0.03, z: 0.4, fill: true, weight: 1.2 },
    { x: 1.1, y: 0.04, w: 0.54, h: 0.38, z: 0.4, fill: true, weight: 8 },
    { x: 1.02, y: -0.3, w: 0.38, h: 0.045, z: 0.4, fill: true, weight: 1.6 },
    { x: 1.06, y: -0.44, w: 0.46, h: 0.045, z: 0.4, fill: true, weight: 1.6 },
    { x: 1.1, y: -0.72, w: 0.54, h: 0.14, z: 0.4, fill: true, weight: 4 },
  ];
  const total = rects.reduce((sum, r) => sum + r.weight, 0);
  return build(count, () => {
    let pick = rand() * total;
    const r = rects.find((rect) => (pick -= rect.weight) <= 0) ?? rects[0];
    if (r.fill) {
      return [r.x + (rand() - 0.5) * r.w, r.y + (rand() - 0.5) * r.h, r.z];
    }
    let d = rand() * 2 * (r.w + r.h);
    const depth = r.z - rand() * 0.05;
    if (d < r.w * 2) {
      const side = d < r.w ? 0.5 : -0.5;
      d %= r.w;
      return [r.x - r.w / 2 + d, r.y + side * r.h, depth];
    }
    d -= r.w * 2;
    const side = d < r.h ? 0.5 : -0.5;
    d %= r.h;
    return [r.x + side * r.w, r.y - r.h / 2 + d, depth];
  });
};

/** Cloud: a cloud with deployments streaming down from it. */
const cloud = (count: number) => {
  const puffs: [number, number, number, number][] = [
    [-0.85, 0.22, 0, 0.46],
    [-0.28, 0.55, -0.05, 0.62],
    [0.42, 0.42, 0.05, 0.56],
    [0.98, 0.18, 0, 0.42],
    [0.08, 0.2, 0.3, 0.5],
  ];
  const floor = -0.02;
  return build(count, () => {
    if (rand() < 0.26) {
      const lane = Math.floor(rand() * 9);
      return [(lane / 8 - 0.5) * 1.9, floor - 0.1 - rand() * 1.15, Math.sin(lane * 2.1) * 0.3];
    }
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const c = puffs[Math.floor(rand() * puffs.length)];
      const s = onSphere();
      const p: V3 = [c[0] + s[0] * c[3], Math.max(floor, c[1] + s[1] * c[3]), c[2] + s[2] * c[3]];
      const buried = puffs.some(
        (o) => o !== c && Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < o[3] * 0.97,
      );
      if (!buried) return p;
    }
    return [0, 0.4, 0];
  });
};

export const SHAPE_NAMES = ["galaxy", "sphere", "network", "chart", "lattice", "screens", "cloud"] as const;

export function createShapes(count: number) {
  const random = new Float32Array(count * 4);
  for (let i = 0; i < random.length; i += 1) random[i] = rand();
  return {
    shapes: [galaxy, sphere, network, chart, lattice, screens, cloud].map((make) => make(count)),
    random,
  };
}
