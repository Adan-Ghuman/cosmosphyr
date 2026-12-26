import { Camera, Geometry, Mesh, Program, Renderer, Texture, Triangle, type OGLRenderingContext } from "ogl";
import type { JourneyFrame } from "../journey";
import {
  PROCESS_STEPS,
  SERVICE_STEPS,
  clamp,
  lerp,
  read,
  smooth,
  type Track,
} from "../tracks";
import { createShapes } from "./shapes";
import {
  panelFragment,
  panelVertex,
  particleFragment,
  particleVertex,
  triangleVertex,
  worldFragment,
} from "./shaders";

const FOV = 45;
const TAN = Math.tan((FOV * Math.PI) / 360);
const DISTANCE = 6;
const RAD = Math.PI / 180;

/* Stage offsets in journey time. */
const HERO = 0;
const NAME = 1;
const SERVICES = 2;
const WORK = 3;
const PROCESS = 4;
const LANDING = 5;

const DIVE: readonly [number, number] = [SERVICES + 0.845, WORK + 0.12];
const EXIT: readonly [number, number] = [WORK + 0.55, WORK + 0.818];

/** Placement is in fractions of the half-viewport, so it adapts to any screen. */
type Placement = { x: Track; y: Track; scale: Track };

const s = SERVICE_STEPS.map((v) => SERVICES + v);
const b = PROCESS_STEPS.map((v) => PROCESS + v);

const WIDE: Placement = {
  x: [
    [HERO, 0.4], [HERO + 0.45, 0.36], [NAME + 0.25, 0],
    [NAME + 0.72, 0], [NAME + 1, 0.44], [s[5], 0.44], [SERVICES + 0.86, 0],
    [EXIT[0], 0], [EXIT[0] + 0.0001, 0.36], [b[4] - 0.02, 0.36], [LANDING + 0.02, 0],
  ],
  y: [
    [HERO, 0.08], [NAME + 0.25, 0], [PROCESS + 0.78, 0],
  ],
  scale: [
    [HERO, 1], [NAME + 0.15, 1.3], [NAME + 0.4, 0.98], [NAME + 0.75, 0.98], [NAME + 1, 1.22],
    [s[5], 1.22], [DIVE[0], 1.5],
  ],
};

const TALL: Placement = {
  x: [[HERO, 0.1], [NAME, 0]],
  y: [
    [HERO, 0.4], [HERO + 0.45, 0.36], [NAME + 0.1, 0], [NAME + 0.72, 0], [NAME + 1, 0.36],
    [s[5], 0.36], [SERVICES + 0.86, 0], [EXIT[0], 0], [EXIT[0] + 0.0001, 0.36], [b[4], 0.36], [LANDING + 0.02, 0],
  ],
  scale: [
    [HERO, 0.55], [NAME, 0.5], [NAME + 0.2, 0.5], [NAME + 0.4, 0.6], [NAME + 0.75, 0.6], [NAME + 1, 0.66], [s[5], 0.66], [DIVE[0], 0.8],
  ],
};

/** [start, end, shape we arrive at] */
const MORPHS: readonly (readonly [number, number, number])[] = [
  [HERO + 0.42, NAME + 0.32, 1],
  [NAME + 0.78, s[0] + 0.02, 2],
  [s[1] - 0.05, s[1] + 0.05, 3],
  [s[2] - 0.05, s[2] + 0.05, 4],
  [s[3] - 0.05, s[3] + 0.05, 5],
  [s[4] - 0.05, s[4] + 0.05, 6],
  [s[5] - 0.02, s[5] + 0.08, 1],
];

const ALPHA: Track = [
  [HERO, 0.95], [NAME + 0.3, 0.8], [SERVICES, 0.95], [DIVE[0], 0.9], [WORK + 0.08, 0.4],
  [EXIT[0] - 0.05, 0.4], [EXIT[0] - 0.005, 0], [EXIT[0] + 0.005, 0], [EXIT[0] + 0.03, 1.15],
  [b[1], 0.95], [b[2], 0.8], [b[3], 0.8], [b[3] + 0.03, 0],
];
const NEBULA: Track = [[HERO, 1], [NAME + 0.3, 0.6], [SERVICES, 0.75], [WORK, 0.7], [PROCESS, 0.45], [LANDING, 0.5]];
const TILT: Track = [[HERO, 0.62], [NAME + 0.3, 0.3], [NAME + 0.8, 0.2], [s[0], 0.12], [s[5], 0.12], [WORK, 0]];
/*
 * The planet. Each change runs for the whole of its step and hands over to the
 * next one, so there is no stretch of scrolling where nothing moves.
 */
const JITTER: Track = [[EXIT[0], 0.8], [b[1] + 0.04, 0]];
const WIRE: Track = [[b[1] - 0.07, 0], [b[2] - 0.01, 1]];
const SOLID: Track = [[b[2] - 0.05, 0], [b[3] + 0.01, 1]];
const LIFE: Track = [[b[3] - 0.05, 0], [b[4] - 0.02, 1]];
const SUN_X: Track = [[b[2], -0.62], [b[4], -0.94], [LANDING - 0.1, 0]];
const SUN_Y: Track = [[b[2], 0.5], [b[4], 0.36]];
const SUN_Z: Track = [[b[2], 0.72], [b[4], 0.06], [LANDING - 0.1, -1]];
const PLANET_TILT = 0.32;

/** Turn of the planet: steady with the scroll, easing off as you come in to land. */
const planetSpin = (t: number) => {
  const p = t - PROCESS;
  const calm = b[4] - PROCESS;
  return 3.4 * (p < calm ? p : calm + (1 - Math.exp((calm - p) * 6)) / 6);
};
const SUN_POWER: Track = [[LANDING - 0.1, 0], [LANDING + 0.05, 1]];

const wrap = (a: number) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

type EngineOptions = {
  canvas: HTMLCanvasElement;
  images: string[];
  reducedMotion: boolean;
};

export type VoyageEngine = {
  frame: (frame: JourneyFrame) => void;
  resize: () => void;
  pointer: (x: number, y: number) => void;
  hold: (down: boolean) => void;
  pick: (x: number, y: number) => number;
  hover: (index: number) => void;
  /** Which project the viewer faces. Fractions are between two projects. */
  aim: (index: number) => void;
  dispose: () => void;
};

function stageHeight(id: string) {
  return document.getElementById(id)?.offsetHeight ?? window.innerHeight;
}

export function createEngine({ canvas, images, reducedMotion }: EngineOptions): VoyageEngine {
  const compact = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  const cap = compact ? 1.5 : 1.75;
  const renderer = new Renderer({ canvas, alpha: false, antialias: false, depth: false, powerPreference: "high-performance", dpr: 1 });
  if (!renderer.isWebgl2) throw new Error("WebGL 2 is required");
  const gl: OGLRenderingContext = renderer.gl;
  const camera = new Camera(gl, { fov: FOV, near: 0.05, far: 60 });

  /* Shared uniforms: one object read by every program that needs it. */
  const res = { value: [1, 1] };
  const center = { value: [0, 0, -DISTANCE] };
  const radius = { value: 1 };
  const time = { value: 0 };
  const inside = { value: 0 };
  const exit = { value: 0 };
  const exitAt = { value: [0, 0] };
  const pitch = { value: 0 };
  const shared = { uRes: res, uTan: { value: TAN }, uCenter: center, uRadius: radius, uInside: inside, uExit: exit, uExitAt: exitAt, uTime: time };

  const world = new Program(gl, {
    vertex: triangleVertex,
    fragment: worldFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...shared,
      uYaw: { value: 0 }, uPitch: pitch, uNebula: { value: 1 },
      uPlanet: { value: 0 }, uWire: { value: 0 }, uSolid: { value: 0 }, uLife: { value: 0 }, uPlanetYaw: { value: 0 },
      uSun: { value: [-0.7, 0.4, 0.5] }, uSunPower: { value: 0 }, uLimb: { value: 0 }, uDim: { value: 1 }, uOctaves: { value: compact ? 4 : 6 },
    },
  });
  const worldMesh = new Mesh(gl, { geometry: new Triangle(gl), program: world, frustumCulled: false });

  const count = compact ? 15000 : 38000;
  const { shapes, random } = createShapes(count);
  const particles = new Program(gl, {
    vertex: particleVertex,
    fragment: particleFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: time, uCenter: center, uExit: exit, uExitAt: exitAt,
      uFrom: { value: 0 }, uTo: { value: 1 }, uMix: { value: 0 }, uBirth: { value: reducedMotion ? 1 : 0 },
      uYaw: { value: 0 }, uTilt: { value: 0 }, uScale: { value: 1 }, uJitter: { value: 0 },
      uMouse: { value: [9, 9] }, uPull: { value: 0 }, uAspect: { value: 1 },
      uSize: { value: compact ? 2 : 2.1 }, uDpr: { value: 1 }, uAlpha: { value: 1 },
      uHide: { value: 0 }, uSignal: { value: 0 }, uStream: { value: 0 }, uDepth: { value: 0 },
    },
  });
  particles.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const particleGeometry = new Geometry(gl, {
    s0: { size: 3, data: shapes[0] }, s1: { size: 3, data: shapes[1] }, s2: { size: 3, data: shapes[2] },
    s3: { size: 3, data: shapes[3] }, s4: { size: 3, data: shapes[4] }, s5: { size: 3, data: shapes[5] },
    s6: { size: 3, data: shapes[6] },
    rnd: { size: 4, data: random },
  });
  const particleMesh = new Mesh(gl, { mode: gl.POINTS, geometry: particleGeometry, program: particles, frustumCulled: false });

  /* Panels are patches of a sphere, so they curve around the viewer. */
  const columns = 24;
  const rows = 14;
  const grid: number[] = [];
  const index: number[] = [];
  for (let y = 0; y <= rows; y += 1)
    for (let x = 0; x <= columns; x += 1) grid.push((x / columns) * 2 - 1, (y / rows) * 2 - 1);
  for (let y = 0; y < rows; y += 1)
    for (let x = 0; x < columns; x += 1) {
      const i = y * (columns + 1) + x;
      index.push(i, i + 1, i + columns + 1, i + columns + 1, i + 1, i + columns + 2);
    }
  const panelGeometry = new Geometry(gl, {
    position: { size: 2, data: new Float32Array(grid) },
    index: { data: new Uint16Array(index) },
  });
  const span = { value: [0.7, 0.4] };
  const panels = images.map((src) => {
    const texture = new Texture(gl, {
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
      anisotropy: 8,
      generateMipmaps: true,
    });
    const program = new Program(gl, {
      vertex: panelVertex,
      fragment: panelFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
      uniforms: {
        ...shared, uPitch: pitch, uSpan: span, tMap: { value: texture },
        uAngle: { value: 0 }, uGrow: { value: 1 }, uLoaded: { value: 0 }, uActive: { value: 0 },
        uHover: { value: 0 }, uPointer: { value: [0.5, 0.5] },
      },
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { src, texture, ready: false, mesh: new Mesh(gl, { geometry: panelGeometry, program, frustumCulled: false }) };
  });

  let requested = false;
  function loadImages() {
    if (requested) return;
    requested = true;
    panels.forEach((panel) => {
      const image = new Image();
      image.src = panel.src;
      image.decode().then(
        () => {
          panel.texture.image = image;
          panel.ready = true;
        },
        () => console.warn(`[voyage] Could not load ${panel.src}`),
      );
    });
  }

  let quality = 1;
  let aspect = 1;
  let tall = false;
  let spacing = 45 * RAD;
  let heading = 0;
  let turning = 0;
  let aimed = 0;
  let mouse = [9, 9];
  const eased = [9, 9];
  let holding = false;
  let held = 0;
  let hovered = -1;
  let landingHeight = 1;
  let slow = 0;
  let frames = 0;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.dpr = Math.min(window.devicePixelRatio, cap) * quality;
    renderer.setSize(w, h);
    aspect = w / h;
    tall = aspect < 0.95;
    camera.perspective({ aspect });
    res.value = [gl.canvas.width, gl.canvas.height];
    const horizontal = 2 * Math.atan(TAN * aspect);
    const width = Math.min(42 * RAD, horizontal * 0.84);
    span.value = [width, 2 * Math.atan(Math.tan(width / 2) * (9 / 16))];
    spacing = tall ? width * 1.14 : Math.max(45 * RAD, width * 1.07);
    landingHeight = stageHeight("contact") / h;
    particles.uniforms.uDpr.value = renderer.dpr;
    particles.uniforms.uAspect.value = aspect;
  }

  /** Drop resolution on machines that cannot keep up; never raise it again. */
  function watchSpeed(delta: number) {
    frames += 1;
    if (frames < 60) return;
    slow = lerp(slow, delta > 1 / 38 ? 1 : 0, 0.03);
    if (slow > 0.7 && quality > 0.5) {
      quality *= 0.8;
      slow = 0;
      world.uniforms.uOctaves.value = 4;
      resize();
    }
  }

  function frame({ t, time: now, delta }: JourneyFrame) {
    watchSpeed(delta);
    if (t > NAME + 0.5) loadImages();
    time.value = reducedMotion ? 20 : now;
    const u = particles.uniforms;
    const w = world.uniforms;

    const birth = Math.min(1, u.uBirth.value + delta / 2.4);
    u.uBirth.value = birth;

    held = lerp(held, holding && t < 0.6 ? 1 : 0, 1 - Math.exp(-delta * (holding ? 2.2 : 5)));
    eased[0] = lerp(eased[0], mouse[0], 1 - Math.exp(-delta * 7));
    eased[1] = lerp(eased[1], mouse[1], 1 - Math.exp(-delta * 7));
    u.uMouse.value = eased;

    /* Shape */
    let from = 0;
    let to = 1;
    let k = 0;
    for (const [start, end, shape] of MORPHS) {
      if (t < start) break;
      if (k > 0) from = to;
      to = shape;
      k = clamp((t - start) / (end - start));
    }
    if (t < NAME) k = Math.max(k, held);
    u.uFrom.value = from;
    u.uTo.value = to;
    u.uMix.value = k;
    const weight = (shape: number) => (from === shape ? 1 - k : 0) + (to === shape ? k : 0);
    const upright = weight(2) + weight(3) + weight(4) + weight(5) + weight(6);
    u.uSignal.value = weight(2);
    u.uStream.value = weight(6);
    u.uDepth.value = weight(4);

    /* Placement */
    const place = tall ? TALL : WIDE;
    const halfH = TAN * DISTANCE;
    const halfW = halfH * aspect;
    const x = read(place.x, t) * halfW;
    let y = (read(place.y, t) + held * (tall ? 0 : 0.14)) * halfH;
    let depth = DISTANCE;
    let scale = read(place.scale, t) * (1 - held * 0.16);

    const dive = smooth(DIVE[0], DIVE[1], t);
    scale = lerp(scale, 7, dive);
    depth = lerp(depth, 0, dive);

    if (t >= EXIT[0]) {
      const nearer = clamp((t - EXIT[0]) / (b[4] - EXIT[0]));
      const base = tall ? lerp(0.66, 0.82, nearer) : lerp(1.2, 1.74, nearer);
      const fall = smooth(b[4] - 0.05, LANDING + 0.04, t);
      /* Contact: the ground rises behind the form as you descend. */
      const screens = (t - LANDING) * landingHeight;
      const rise = smooth(0.25, 1, screens);
      depth = DISTANCE;
      /* Growing by a constant ratio reads as a steady approach. */
      scale = base * Math.pow(9 / base, fall);
      y = lerp(y + base, lerp(-0.62, 1.9, rise), fall) - scale;
      w.uDim.value = lerp(1, 0.14, smooth(0.1, 0.7, screens));
    } else {
      w.uDim.value = 1;
    }

    center.value = [x, y, -depth];
    radius.value = scale;
    u.uScale.value = scale;

    /* Inside the sphere */
    inside.value = t >= PROCESS ? 0 : smooth(DIVE[0], DIVE[0] + 0.06, t);
    /* On tall screens the next words arrive lower down, so the opening takes longer. */
    const gone = tall ? WORK + 0.927 : EXIT[1];
    const leaving = clamp((t - EXIT[0]) / (gone - EXIT[0]));
    exit.value = t >= PROCESS ? 0 : Math.pow(leaving, 1.7) * (Math.hypot(aspect, 1) + 0.9);
    exitAt.value = [x / halfH, y / halfH];

    /* Turning inside the sphere */
    const goal = aimed * spacing;
    turning = lerp(turning, goal - heading, 0.2);
    heading = goal;
    pitch.value = (tall ? 4.5 : 4.2) * RAD + (reducedMotion ? 0 : eased[1] < 2 ? eased[1] * -0.012 : 0);
    const sway = reducedMotion || eased[0] > 2 ? 0 : eased[0] * 0.02;
    const yaw = heading + sway;
    w.uYaw.value = yaw;
    w.uPitch.value = pitch.value;

    const free = wrap(time.value * 0.09);
    const poised = Math.sin(time.value * 0.35) * 0.22 - 0.28 * weight(2) - 0.42 * weight(3) - 0.62 * weight(4) - 0.3 * weight(5);
    const orbit = lerp(free, poised, clamp(upright));
    /* Offset so that land, not ocean, faces the viewer when the lights come on. */
    const planetYaw = -1.7 + time.value * 0.012 + planetSpin(t);
    if (t < EXIT[0]) {
      u.uYaw.value = lerp(orbit, yaw, dive);
      u.uTilt.value = read(TILT, t) * (1 - held * 0.5) + 0.1 * weight(3) + 0.38 * weight(4);
    } else {
      /* The dust turns with the planet it becomes. */
      u.uYaw.value = -planetYaw;
      u.uTilt.value = PLANET_TILT;
    }
    u.uJitter.value = t < EXIT[0] ? 0 : read(JITTER, t);
    u.uAlpha.value = read(ALPHA, t);
    /* Loose stars follow the pointer. Finished shapes barely do, or they look dented. */
    u.uPull.value = eased[0] > 2 ? 0 : 0.3 * (1 - weight(1)) * (1 - 0.55 * clamp(upright)) * (1 - dive);
    u.uHide.value = t < EXIT[0] ? 0 : read(SOLID, t);

    /* Planet */
    w.uNebula.value = read(NEBULA, t);
    w.uPlanet.value = t >= EXIT[0] ? 1 : 0;
    w.uWire.value = read(WIRE, t);
    w.uSolid.value = read(SOLID, t);
    w.uLife.value = read(LIFE, t);
    w.uPlanetYaw.value = planetYaw;
    /* The sun comes up from behind the visible edge of the planet, then rests on it. */
    const reach = Math.hypot(y, depth);
    const limb = Math.tan(Math.atan2(y, depth) + Math.asin(Math.min(0.999, scale / reach)));
    const dawn = smooth(b[4], LANDING - 0.1, t);
    const below = lerp(0.1, 0.004, smooth(LANDING - 0.1, LANDING + 0.06, t));
    w.uLimb.value = limb;
    w.uSun.value = [read(SUN_X, t), lerp(read(SUN_Y, t), limb - below, dawn), read(SUN_Z, t)];
    w.uSunPower.value = read(SUN_POWER, t) * (1 - 0.55 * smooth(0.35, 1, (t - LANDING) * landingHeight));

    renderer.render({ scene: worldMesh, camera, clear: false });

    if (inside.value > 0) {
      panels.forEach((panel, i) => {
        const angle = i * spacing - yaw;
        if (Math.abs(angle) > 1.25) return;
        const p = panel.mesh.program.uniforms;
        const near = 1 - smooth(0.25, 0.75, Math.abs(i - heading / spacing));
        p.uAngle.value = angle;
        /* The lights go down as you leave, so the line over the wall stays readable. */
        p.uActive.value = near * (1 - clamp((t - EXIT[0] + 0.02) / 0.085));
        p.uGrow.value = 0.94 + near * 0.06 - Math.min(0.05, Math.abs(turning) * 0.9);
        p.uLoaded.value = lerp(p.uLoaded.value, panel.ready ? 1 : 0, 0.06);
        p.uHover.value = lerp(p.uHover.value, hovered === i && !reducedMotion ? 1 : 0, 0.09);
        renderer.render({ scene: panel.mesh, camera, clear: false });
      });
    }
    if (u.uAlpha.value > 0.002) renderer.render({ scene: particleMesh, camera, clear: false });
  }

  /** Which project panel is under a screen point? */
  function pick(clientX: number, clientY: number) {
    const px = ((clientX / window.innerWidth) * 2 - 1) * TAN * aspect;
    const py = (1 - (clientY / window.innerHeight) * 2) * TAN;
    const c = Math.cos(-pitch.value);
    const si = Math.sin(-pitch.value);
    const length = Math.hypot(px, py, 1);
    const [dx, dy, dz] = [px / length, py / length, -1 / length];
    const ry = c * dy - si * dz;
    const rz = si * dy + c * dz;
    const lon = Math.atan2(dx, -rz) + world.uniforms.uYaw.value;
    const lat = Math.asin(clamp(ry, -1, 1));
    if (Math.abs(lat) > span.value[1] / 2) return -1;
    const i = Math.round(lon / spacing);
    if (!panels[i] || Math.abs(lon - i * spacing) > span.value[0] / 2) return -1;
    panels[i].mesh.program.uniforms.uPointer.value = [
      (lon - i * spacing) / span.value[0] + 0.5,
      lat / span.value[1] + 0.5,
    ];
    return i;
  }

  resize();

  return {
    frame,
    resize,
    pick,
    pointer: (x, y) => {
      mouse = [(x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2];
      if (eased[0] > 2) {
        eased[0] = mouse[0];
        eased[1] = mouse[1];
      }
    },
    hold: (down) => {
      holding = down;
    },
    hover: (i) => {
      hovered = i;
    },
    aim: (i) => {
      aimed = i;
    },
    dispose: () => {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
