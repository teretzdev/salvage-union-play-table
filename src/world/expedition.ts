// The open trail, live: a tight map of outposts around the crawler, built from
// the same plates, signs and wasteland the hub uses. You walk the frame on the
// ground and the camera follows behind. The layout comes from trail.ts, so the
// generator can grow into an open world without touching this scene.
import * as THREE from 'three';
import { createMaterials } from './legacy/textures.js';
import { buildWasteland, makeRenderer } from './wasteland';
import { buildWalker, type WalkerVariant } from '../three/walkerModel';
import { conditionsFor, type Conditions } from './conditions';
import { HUB_ENTER, SPACE_ENTER, spaceAt, type Trail, type TrailSpace } from './trail';

export type WalkDir = 'forward' | 'back' | 'left' | 'right';

export interface TrailHooks {
  /** The place the walker entered, or null out on the dust. */
  onSpace?: (space: TrailSpace | null) => void;
}

export interface TrailRunOptions {
  variant?: WalkerVariant;
  damaged?: boolean;
  gear?: string[];
  conditions?: Conditions;
  hooks?: TrailHooks;
}

export interface TrailHandle {
  resize(): void;
  dispose(): void;
  /** Hold or release a walk control (touch buttons and keyboard share it). */
  setInput(dir: WalkDir, down: boolean): void;
  /** Where the walker stands and which way it faces, for the minimap. */
  position(): { x: number; z: number; heading: number };
}

const WALK_SPEED = 8.5;
const BACK_SPEED = 5;
const TURN_SPEED = 1.9;
const PAD_RADIUS = 5.4;
const HUB_RADIUS = 10;
const WALKER_SCALE = 1.7;

function signTexture(top: string, sub: string, accent = '#d2601c'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  x.fillStyle = '#12100c';
  x.fillRect(0, 0, 512, 192);
  x.strokeStyle = accent;
  x.lineWidth = 8;
  x.strokeRect(4, 4, 504, 184);
  x.fillStyle = '#f0d9a8';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = 'bold 56px "Arial Narrow", Impact, sans-serif';
  x.fillText(top.toUpperCase(), 256, 78, 470);
  x.fillStyle = accent;
  x.font = 'bold 28px ui-monospace, monospace';
  x.fillText(sub.toUpperCase(), 256, 142, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function awningTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? '#d2601c' : '#4a3a2a';
    x.fillRect(i * 16, 0, 16, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTrailRun(canvas: HTMLCanvasElement, trail: Trail, options: TrailRunOptions = {}): TrailHandle {
  const conditions = options.conditions ?? conditionsFor(1);
  const renderer = makeRenderer(canvas);
  const screenRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  renderer.setPixelRatio(Math.min(screenRatio, 1.5));
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.2, 700);
  const world = buildWasteland(renderer, scene, { size: 260, shadows: true, dust: 420, conditions });
  const T = world.textures;
  const M = createMaterials(T);

  const panel = (color: number, rough = 0.94, metal = 0.32) =>
    new THREE.MeshStandardMaterial({ map: T.panel, color, roughness: rough, metalness: metal });
  const deckMat = panel(0x5b625d);
  const pathMat = panel(0x4c4840, 0.98, 0.15);
  const rustMat = panel(0x8b5a38);
  const darkMat = panel(0x2b3032, 0.86, 0.5);
  const paleMat = panel(0xb3a68c, 0.92, 0.12);
  const hazardMat = new THREE.MeshStandardMaterial({ map: T.hazard, roughness: 0.7, metalness: 0.35 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x2a2010, emissive: 0xffd7a0, emissiveIntensity: 2.3, roughness: 0.5 });
  const fireMat = new THREE.MeshStandardMaterial({ color: 0x3a1d08, emissive: 0xff8a3c, emissiveIntensity: 2.6, roughness: 0.5 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x300a06, emissive: 0xff3b2a, emissiveIntensity: 2.4, roughness: 0.5 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x06231a, emissive: 0x35d98c, emissiveIntensity: 1.8, roughness: 0.5 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x8e8b70, roughness: 1, side: THREE.DoubleSide });
  const awningMat = new THREE.MeshStandardMaterial({ map: awningTexture(), roughness: 0.95, side: THREE.DoubleSide });

  const mapGroup = new THREE.Group();
  scene.add(mapGroup);

  const box = (w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const cyl = (r: number, h: number, mat: THREE.Material, seg = 8): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  /** A sign on a mast, turned so the crew reads it on the way in. */
  const signPost = (g: THREE.Group, top: string, sub: string, yaw: number, accent?: string) => {
    const pivot = new THREE.Group();
    pivot.rotation.y = yaw;
    const post = cyl(0.1, 4.0, darkMat, 6);
    post.position.y = 2.16;
    pivot.add(post);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 1.5),
      new THREE.MeshBasicMaterial({ map: signTexture(top, sub, accent), toneMapped: false }),
    );
    board.position.set(0, 3.55, 0.12);
    pivot.add(board);
    const back = box(4.05, 1.62, 0.08, darkMat);
    back.position.set(0, 3.55, 0.05);
    pivot.add(back);
    g.add(pivot);
  };

  const facingHub = (s: TrailSpace) => (s.kind === 'hub' ? 0 : Math.atan2(-s.x, -s.z));

  /** A crate of the given size standing on the pad. */
  const crate = (g: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, ry = 0) => {
    const m = box(w, h, d, mat);
    m.position.set(x, y + h / 2, z);
    m.rotation.y = ry;
    g.add(m);
    return m;
  };

  const buildPad = (g: THREE.Group, r: number) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.5, 0.16, 16), deckMat);
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    g.add(pad);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.16, 0.1, 6, 30), hazardMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.18;
    g.add(ring);
  };

  const y0 = 0.16;

  const buildHub = (s: TrailSpace, first: TrailSpace | null) => {
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    buildPad(g, HUB_RADIUS);
    // A gangway gate: reads as the crawler without building the whole hull.
    const yaw = first ? Math.atan2(first.x - s.x, first.z - s.z) : 0;
    const gate = new THREE.Group();
    gate.rotation.y = yaw;
    for (const side of [-1, 1]) {
      const pylon = box(1.5, 8.6, 1.5, rustMat);
      pylon.position.set(side * 4.9, 4.46, 0);
      gate.add(pylon);
      const foot = box(2.1, 0.5, 2.1, darkMat);
      foot.position.set(side * 4.9, 0.4, 0);
      gate.add(foot);
      const band = box(1.58, 0.5, 1.58, hazardMat);
      band.position.set(side * 4.9, 2.0, 0);
      gate.add(band);
    }
    const beam = box(11.6, 1.3, 1.8, darkMat);
    beam.position.set(0, 8.4, 0);
    gate.add(beam);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 1.15),
      new THREE.MeshBasicMaterial({ map: signTexture('Crawler #279', 'Home ground · step out from here'), toneMapped: false }),
    );
    sign.position.set(0, 8.4, 0.94);
    gate.add(sign);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), greenMat);
    beacon.position.set(0, 9.3, 0);
    gate.add(beacon);
    g.add(gate);
    // Four lamps round the pad so the hub reads at night.
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const lx = Math.cos(a) * 8.1;
      const lz = Math.sin(a) * 8.1;
      const mast = cyl(0.08, 3.4, darkMat, 6);
      mast.position.set(lx, 1.86, lz);
      g.add(mast);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), lampMat);
      bulb.position.set(lx, 3.66, lz);
      g.add(bulb);
    }
    crate(g, -6.6, y0, 4.8, 1.5, 1.1, 1.3, darkMat, 0.2);
    crate(g, -6.9, y0 + 1.1, 4.85, 1.1, 0.8, 1.0, rustMat, -0.15);
    crate(g, 6.2, y0, -5.0, 1.3, 0.9, 1.1, paleMat, 0.35);
    if (conditions.time === 'night') {
      const lamp = new THREE.PointLight(0xffd9a8, 22, 34, 2);
      lamp.position.set(0, 8, 0);
      g.add(lamp);
    }
    return g;
  };

  const buildTrader = () => {
    const g = new THREE.Group();
    buildPad(g, PAD_RADIUS);
    const counter = box(2.6, 1.05, 0.95, rustMat);
    counter.position.set(0, y0 + 0.52, -0.6);
    g.add(counter);
    const top = box(2.9, 0.12, 1.15, darkMat);
    top.position.set(0, 1.3, -0.6);
    g.add(top);
    for (const [px, pz] of [[-1.9, 0.95], [1.9, 0.95], [-1.9, -1.7], [1.9, -1.7]]) {
      const pole = cyl(0.06, 2.7, darkMat, 6);
      pole.position.set(px, y0 + 1.35, pz);
      g.add(pole);
    }
    const awning = box(4.3, 0.08, 3.1, awningMat);
    awning.position.set(0, 2.95, -0.35);
    awning.rotation.x = 0.13;
    g.add(awning);
    crate(g, -0.85, 1.36, -0.6, 0.5, 0.32, 0.45, paleMat, 0.2);
    crate(g, 0.1, 1.36, -0.62, 0.44, 0.4, 0.44, darkMat, -0.1);
    crate(g, 0.9, 1.36, -0.58, 0.5, 0.28, 0.4, rustMat, 0.1);
    crate(g, 2.5, y0, 1.1, 1.0, 0.85, 1.0, darkMat, 0.25);
    crate(g, 1.45, y0, 1.4, 0.8, 0.6, 0.8, rustMat, -0.2);
    crate(g, -2.4, y0, 1.2, 0.9, 0.7, 0.9, paleMat, 0.1);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMat);
    lantern.position.set(0, 2.5, 0.2);
    g.add(lantern);
    const light = new THREE.PointLight(0xffc48a, 18, 14, 2);
    light.position.set(0, 2.3, -0.2);
    g.add(light);
    return g;
  };

  const buildSalvage = () => {
    const g = new THREE.Group();
    buildPad(g, PAD_RADIUS);
    const plate = box(3.5, 0.28, 2.4, rustMat);
    plate.position.set(0.1, 1.15, -0.2);
    plate.rotation.set(0.44, 0.3, 0.18);
    g.add(plate);
    const plate2 = box(2.4, 0.2, 1.7, darkMat);
    plate2.position.set(-1.2, 0.75, 1.3);
    plate2.rotation.set(-0.25, -0.5, 0.5);
    g.add(plate2);
    crate(g, 1.75, y0, 0.35, 1.15, 1.05, 1.15, darkMat, 0.2);
    crate(g, -1.8, y0, -0.45, 0.95, 0.8, 0.95, paleMat, -0.2);
    const engine = box(1.4, 1.0, 1.2, darkMat);
    engine.position.set(-0.35, y0 + 0.5, -1.7);
    engine.rotation.y = 0.15;
    g.add(engine);
    const beamA = cyl(0.13, 3.6, rustMat, 6);
    beamA.position.set(1.3, 0.95, -1.5);
    beamA.rotation.set(0.6, 0.2, 1.05);
    g.add(beamA);
    const beamB = cyl(0.11, 3.0, darkMat, 6);
    beamB.position.set(-1.4, 0.55, 1.6);
    beamB.rotation.set(1.25, 0.4, 0.25);
    g.add(beamB);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.19, 8, 14), darkMat);
    wheel.position.set(1.9, 0.8, 1.15);
    wheel.rotation.set(1.15, 0.45, 0);
    wheel.castShadow = true;
    g.add(wheel);
    const scrap = box(0.9, 0.55, 0.12, hazardMat);
    scrap.position.set(0.4, 0.5, 1.6);
    scrap.rotation.set(-0.3, 0.5, 0.2);
    g.add(scrap);
    return g;
  };

  const buildCamp = () => {
    const g = new THREE.Group();
    buildPad(g, PAD_RADIUS);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 6, 16), darkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.3;
    g.add(ring);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const log = cyl(0.1, 1.15, rustMat, 6);
      log.position.set(Math.cos(a) * 0.05, 0.34, Math.sin(a) * 0.05);
      log.rotation.set(Math.PI / 2 - 0.3, a, 0);
      g.add(log);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.0, 7), fireMat);
    flame.position.set(0, 0.95, 0);
    g.add(flame);
    const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 6), fireMat);
    flame2.position.set(0.12, 0.8, -0.08);
    flame2.rotation.z = 0.2;
    g.add(flame2);
    const light = new THREE.PointLight(0xff8a3c, 16, 15, 2);
    light.position.set(0, 1.3, 0);
    g.add(light);
    // a lean-to tarp at the side of the fire
    for (const pz of [-1.5, 1.5]) {
      const pole = cyl(0.07, 2.5, darkMat, 6);
      pole.position.set(1.9, y0 + 1.25, pz);
      g.add(pole);
    }
    const roof = box(2.7, 0.06, 3.5, clothMat);
    roof.position.set(1.0, 2.5, 0);
    roof.rotation.z = 0.36;
    g.add(roof);
    crate(g, -1.6, y0, 0.3, 0.8, 0.5, 0.8, darkMat, 0.2);
    crate(g, 0.35, y0, 1.9, 0.8, 0.48, 0.8, rustMat, -0.15);
    crate(g, -0.85, y0, -1.85, 0.82, 0.5, 0.78, paleMat, 0.1);
    return g;
  };

  const beacons: THREE.Mesh[] = [];

  const buildRelay = () => {
    const g = new THREE.Group();
    buildPad(g, PAD_RADIUS);
    const base = box(1.2, 0.75, 1.2, rustMat);
    base.position.set(0, y0 + 0.37, 0);
    g.add(base);
    const mast = cyl(0.12, 7.4, darkMat, 8);
    mast.position.set(0, y0 + 3.7, 0);
    g.add(mast);
    for (const [by, bw] of [[4.6, 2.0], [5.7, 1.4]]) {
      const bar = box(bw, 0.1, 0.1, darkMat);
      bar.position.set(0, by, 0);
      g.add(bar);
    }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.3), paleMat);
    dish.position.set(0.55, 5.0, 0.1);
    dish.rotation.set(1.1, 0.2, 0.5);
    dish.castShadow = true;
    g.add(dish);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), redMat);
    beacon.position.set(0, y0 + 7.55, 0);
    g.add(beacon);
    beacons.push(beacon);
    const equip = box(1.1, 0.85, 0.7, paleMat);
    equip.position.set(1.6, y0 + 0.42, 0.9);
    equip.rotation.y = -0.25;
    g.add(equip);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.32), greenMat);
    screen.position.set(1.58, y0 + 0.62, 1.27);
    screen.rotation.y = -0.25;
    g.add(screen);
    return g;
  };

  const buildCache = () => {
    const g = new THREE.Group();
    buildPad(g, PAD_RADIUS);
    crate(g, 0, y0, 0, 1.6, 1.05, 1.25, darkMat, 0.1);
    crate(g, 0, y0 + 1.05, 0, 1.4, 0.8, 1.05, rustMat, -0.08);
    const band = box(1.46, 0.22, 1.1, hazardMat);
    band.position.set(0, y0 + 1.15, 0);
    band.rotation.y = -0.08;
    g.add(band);
    const lid = box(1.7, 0.1, 1.25, paleMat);
    lid.position.set(0.15, 2.5, -0.55);
    lid.rotation.set(-0.95, 0.1, 0.2);
    g.add(lid);
    crate(g, 1.85, y0, 0.7, 0.95, 0.7, 0.95, paleMat, 0.3);
    crate(g, -1.75, y0, -0.7, 0.85, 0.6, 0.85, darkMat, -0.2);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMat);
    glow.position.set(0, 2.15, 0.15);
    g.add(glow);
    const light = new THREE.PointLight(0xffc46a, 9, 10, 2);
    light.position.set(0, 1.9, 0.7);
    g.add(light);
    return g;
  };

  const buildSpace = (space: TrailSpace, first: TrailSpace | null): THREE.Group => {
    const g =
      space.kind === 'hub'
        ? buildHub(space, first)
        : space.kind === 'trader'
          ? buildTrader()
          : space.kind === 'salvage'
            ? buildSalvage()
            : space.kind === 'camp'
              ? buildCamp()
              : space.kind === 'relay'
                ? buildRelay()
                : buildCache();
    g.position.set(space.x, 0, space.z);
    if (space.kind !== 'hub') {
      const accent =
        space.kind === 'trader' ? '#e8b06a' : space.kind === 'salvage' ? '#d2601c' : space.kind === 'camp' ? '#ff9a4d' : space.kind === 'relay' ? '#f08a6a' : '#e8c95a';
      signPost(g, space.name, `${space.kind === 'cache' ? 'cache' : space.kind} · T${space.tech}`, facingHub(space), accent);
    }
    return g;
  };

  const hub = trail.spaces.find((s) => s.kind === 'hub');
  const firstLink = trail.links.find((l) => l.a === 'hub' || l.b === 'hub');
  const firstId = firstLink ? (firstLink.a === 'hub' ? firstLink.b : firstLink.a) : null;
  const firstSpace = trail.spaces.find((s) => s.id === firstId) ?? null;

  for (const link of trail.links) {
    const a = trail.spaces.find((s) => s.id === link.a);
    const b = trail.spaces.find((s) => s.id === link.b);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len;
    const uz = dz / len;
    const ra = a.kind === 'hub' ? HUB_RADIUS - 0.4 : PAD_RADIUS - 0.4;
    const rb = b.kind === 'hub' ? HUB_RADIUS - 0.4 : PAD_RADIUS - 0.4;
    const usable = Math.max(1.5, len - ra - rb);
    const mid = ra + usable / 2;
    const path = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, usable), pathMat);
    path.position.set(a.x + ux * mid, 0.06, a.z + uz * mid);
    path.rotation.y = Math.atan2(ux, uz);
    path.receiveShadow = true;
    mapGroup.add(path);
    // low edge studs so the way on reads in the dark
    const studs = Math.max(2, Math.floor(usable / 6));
    const lx = uz;
    const lz = -ux;
    for (let i = 1; i <= studs; i++) {
      const d = ra + (usable * i) / (studs + 1);
      for (const side of [-1, 1]) {
        const stud = box(0.14, 0.1, 0.26, lampMat);
        stud.position.set(a.x + ux * d + lx * 1.42 * side, 0.12, a.z + uz * d + lz * 1.42 * side);
        stud.rotation.y = Math.atan2(ux, uz);
        mapGroup.add(stud);
      }
    }
  }

  for (const space of trail.spaces) mapGroup.add(buildSpace(space, firstSpace));

  // The frame the crew walks, with its mounted gear and a blob shadow so it
  // sits on the ground without a full shadow map.
  const walker = buildWalker({
    variant: options.variant ?? 'heavy',
    tone: 'union',
    damaged: !!options.damaged,
    gear: options.gear ?? [],
  });
  walker.scale.setScalar(WALKER_SCALE);
  scene.add(walker);
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(1.7, 20),
    new THREE.MeshBasicMaterial({ color: 0x0b0906, transparent: true, opacity: 0.36, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.09;
  scene.add(blob);
  const lamp = new THREE.PointLight(0xffd9a8, conditions.time === 'night' ? 16 : 5, 20, 2);
  lamp.position.set(0, 2.4, 0);
  walker.add(lamp);

  // Start just outside the gate, facing the first spoke.
  const start: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  let heading = 0;
  if (firstSpace) {
    const dx = firstSpace.x;
    const dz = firstSpace.z;
    const len = Math.hypot(dx, dz) || 1;
    heading = Math.atan2(dx / len, dz / len);
    start.set((dx / len) * 6.5, 0, (dz / len) * 6.5);
  }
  const pos = { x: start.x, z: start.z };
  let walkPhase = 0;
  let moving = false;

  // Bounds: the whole map plus a margin of dust, so the walker cannot wander off it.
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of trail.spaces) {
    minX = Math.min(minX, s.x);
    maxX = Math.max(maxX, s.x);
    minZ = Math.min(minZ, s.z);
    maxZ = Math.max(maxZ, s.z);
  }
  const margin = 30;

  const keys = new Set<string>();
  const held: Record<WalkDir, boolean> = { forward: false, back: false, left: false, right: false };
  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      keys.add(e.code);
      e.preventDefault();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };
  const onBlur = () => keys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // First camera pose, straight behind the frame.
  const placeCamera = (snap: boolean) => {
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    // A tall, narrow window keeps the frame above the card at the bottom.
    const narrow = camera.aspect < 0.9;
    const desired = new THREE.Vector3(pos.x - fx * 16, 11 + (narrow ? 3 : 0), pos.z - fz * 16);
    if (snap) camera.position.copy(desired);
    else camera.position.lerp(desired, 0.08);
    const ahead = narrow ? 0.5 : 4;
    camera.lookAt(pos.x + fx * ahead, narrow ? 1.6 : 2.2, pos.z + fz * ahead);
  };
  placeCamera(true);

  let raf = 0;
  let last = performance.now();
  let t = 0;
  let disposed = false;
  let insideId: string | null | undefined = undefined;

  const frame = (now: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const raw = Math.max(0, (now - last) / 1000);
    const dt = Math.min(raw, 0.05);
    last = now;
    t += dt;

    const forward = (keys.has('KeyW') || keys.has('ArrowUp') || held.forward ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') || held.back ? 1 : 0);
    const turn = (keys.has('KeyA') || keys.has('ArrowLeft') || held.left ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') || held.right ? 1 : 0);
    heading += turn * TURN_SPEED * dt;
    const speed = forward > 0 ? WALK_SPEED : forward < 0 ? -BACK_SPEED : 0;
    pos.x += Math.sin(heading) * speed * dt;
    pos.z += Math.cos(heading) * speed * dt;
    pos.x = Math.max(minX - margin, Math.min(maxX + margin, pos.x));
    pos.z = Math.max(minZ - margin, Math.min(maxZ + margin, pos.z));
    moving = speed !== 0;
    if (moving) walkPhase += dt * (forward > 0 ? 5.4 : 4.2);

    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    walker.position.set(pos.x, Math.abs(Math.sin(walkPhase)) * 0.1, pos.z);
    walker.rotation.y = heading;
    walker.rotation.z = moving ? Math.sin(walkPhase) * 0.018 : 0;
    blob.position.set(pos.x, 0.09, pos.z);

    const inside = spaceAt(trail, pos.x, pos.z);
    const nextId = inside ? inside.id : null;
    if (nextId !== insideId) {
      insideId = nextId;
      options.hooks?.onSpace?.(inside);
    }

    // Relay beacons blink; the fire and lamps keep their own glow.
    if (beacons.length) {
      const on = Math.sin(t * 2.6) > 0.2;
      for (const b of beacons) b.visible = on;
    }

    world.update(dt, t);
    placeCamera(false);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    resize,
    setInput(dir, down) {
      held[dir] = down;
    },
    position() {
      return { x: pos.x, z: pos.z, heading };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}
