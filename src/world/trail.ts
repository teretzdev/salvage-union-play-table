// The open trail: a tight map of places around Crawler #279.
// Pure data, no three.js. The crawler is the hub. Each spoke runs out to a
// tight cluster of places, and some spokes carry a linear spur. Every place
// belongs to one of the existing sites and one of its faces, so the trail
// uses the same names, standing and patrons as the job board.
import type { Cost, TechLevel } from '../engine/campaign';
import { SITES, npcsAtSite, siteById, worldNpc } from '../data/world';

export type SpaceKind = 'trader' | 'salvage' | 'camp' | 'relay' | 'cache';
export type SpaceRole = 'hub' | 'gateway' | 'cluster' | 'spur';

export interface TrailSpace {
  id: string;
  name: string;
  kind: SpaceKind | 'hub';
  role: SpaceRole;
  /** Which spoke out of the hub the place belongs to. 0 is the hub itself. */
  spoke: number;
  /** Ground position in metres. The hub stands at 0, 0. */
  x: number;
  z: number;
  /** Tech Level of the scrap and stock here. */
  tech: TechLevel;
  blurb: string;
  /** The site this place belongs to. The hub is the crawler itself. */
  siteId: string;
  /** The face who runs, claims or hosts the place. The hub is Tally. */
  patronId: string;
}

export interface TrailLink {
  a: string;
  b: string;
}

export interface Trail {
  seed: number;
  spaces: TrailSpace[];
  links: TrailLink[];
}

/** How the map is grouped. Tight: one cluster per spoke, close to its gateway. */
export const SPOKE_LENGTH = 30;
export const CLUSTER_MIN = 9;
export const CLUSTER_MAX = 12;
export const SPUR_STEP = 11;
export const MIN_GAP = 7;
/** The walker is in a place when it stands this close to its centre. */
export const SPACE_ENTER = 7.5;
export const HUB_ENTER = 12;

export const SPACE_KINDS: SpaceKind[] = ['trader', 'salvage', 'camp', 'relay', 'cache'];

export const KIND_INFO: Record<SpaceKind | 'hub', { label: string; action: string }> = {
  hub: { label: 'Hub', action: 'Start here' },
  trader: { label: 'Trader', action: 'Buy gear' },
  salvage: { label: 'Salvage', action: 'Strip the wreck' },
  camp: { label: 'Camp', action: 'Rest by the fire' },
  relay: { label: 'Relay', action: 'Listen in' },
  cache: { label: 'Cache', action: 'Open the cache' },
};

/** The noun a place adds to its site name: "Barrowtown stall", "Salt Flats wreck". */
const NOUN: Record<SpaceKind, string> = {
  trader: 'stall',
  salvage: 'wreck',
  camp: 'camp',
  relay: 'relay',
  cache: 'cache',
};

/** Flavour names, used only when a site already has a place of the same kind. */
const NAMES: Record<SpaceKind, string[]> = {
  trader: ['Parts Stall', 'Water Desk', 'Scrap Broker', 'Tool Trader', 'Canteen Stall', 'Bearing Cart'],
  salvage: ['Wreck Field', 'Hauler Graveyard', 'Collapsed Silo', 'Plate Drift', 'Engine Heap', 'Bent Leg Yard'],
  camp: ['Fire Pit', 'Crew Camp', 'Rest Tarp', 'Kettle Stop', 'Shelter Ring'],
  relay: ['Relay Post', 'Signal Mast', 'Listening Post', 'Aerial Stump'],
  cache: ['Sealed Cache', 'Buried Locker', 'Supply Drop', 'Locked Pod'],
};

const BLURBS: Record<SpaceKind | 'hub', string[]> = {
  hub: ['Home ground. The crawler walks on, and the crew steps out from here.'],
  trader: [
    'A stall under a patched awning. Scrap for gear, no questions about where the gear came from.',
    'Shelves of salvaged parts and a scale that always tips the trader way.',
  ],
  salvage: [
    'A heap of a broken frame and its plates. Plenty to strip if the crew has the tools.',
    'A wreck field with a few good lengths of hull still left in it.',
  ],
  camp: [
    'A fire, a tarp and three seats cut from crates. A safe place to rest for a few hours.',
    'Someone left the fire banked. The crew can sit a while and take the weight off.',
  ],
  relay: ['A mast that still hears the wastes. The crew can listen in for a while.'],
  cache: [
    'A locked pod half under the dust. It opens with a pry bar and patience.',
    'A pile of crates with one yellow lamp still lit.',
  ],
};

/** Small seeded random generator, so a route is the same on every visit. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (seed: number, text: string): number => {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
};

const normSeed = (seed: number): number => (Math.abs(Math.floor(seed)) || 1) >>> 0;

function shuffle<T>(list: T[], rnd: () => number): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const techFor = (distance: number, rnd: () => number): TechLevel => {
  const base = distance > SPOKE_LENGTH + 12 ? 2 : 1;
  return Math.min(6, base + Math.floor(rnd() * 2)) as TechLevel;
};

/** A stable route for a pilot, used until the crew picks a new one. */
export function defaultTrailSeed(pilotId: string): number {
  return (hash(1, pilotId) % 80000) + 10000;
}

/**
 * Lays out one route: the hub, three spokes, a tight cluster on each spoke and
 * a linear chain on at least one spoke. Every place connects back to the hub.
 */
export function generateTrail(seed: number): Trail {
  const s = normSeed(seed);
  const rnd = mulberry32(s);
  const pools = new Map<SpaceKind, string[]>();
  for (const kind of SPACE_KINDS) pools.set(kind, shuffle([...NAMES[kind]], rnd));
  let extra = 0;
  const flavourFor = (kind: SpaceKind): string => {
    const pool = pools.get(kind) as string[];
    if (pool.length) return pool.shift() as string;
    extra += 1;
    return `${KIND_INFO[kind].label} ${extra}`;
  };
  const blurbFor = (kind: SpaceKind | 'hub'): string => {
    const lines = BLURBS[kind];
    return lines[Math.floor(rnd() * lines.length)];
  };

  // The sites round the crawler, in a seeded order. Places work through the
  // list in turn, so a route touches several sites instead of one.
  const siteIds = shuffle(
    SITES.filter((site) => site.id !== 'crawler').map((site) => site.id),
    rnd,
  );
  let siteCursor = 0;
  const usedNames = new Set<string>();
  /** The face who runs a place: traders pick a trader if the site has one. */
  const patronFor = (siteId: string, kind: SpaceKind): string => {
    const people = npcsAtSite(siteId);
    const keepers = people.filter((n) => /trader|boss|clerk|quartermaster/i.test(n.role));
    const list = kind === 'trader' && keepers.length ? keepers : people;
    return list[Math.floor(rnd() * list.length)].id;
  };
  /** Picks the next unused site for a place, or adds a flavour to break a tie. */
  const siteAndNameFor = (kind: SpaceKind): { siteId: string; name: string } => {
    for (let tries = 0; tries < siteIds.length; tries++) {
      const siteId = siteIds[(siteCursor + tries) % siteIds.length];
      const name = `${siteById(siteId)?.name ?? siteId} ${NOUN[kind]}`;
      if (!usedNames.has(name)) {
        siteCursor = (siteCursor + tries + 1) % siteIds.length;
        usedNames.add(name);
        return { siteId, name };
      }
    }
    const siteId = siteIds[siteCursor % siteIds.length];
    siteCursor = (siteCursor + 1) % siteIds.length;
    const name = `${siteById(siteId)?.name ?? siteId} ${flavourFor(kind)}`;
    usedNames.add(name);
    return { siteId, name };
  };

  const hub: TrailSpace = {
    id: 'hub',
    name: 'Crawler #279',
    kind: 'hub',
    role: 'hub',
    spoke: 0,
    x: 0,
    z: 0,
    tech: 1,
    blurb: blurbFor('hub'),
    siteId: 'crawler',
    patronId: 'tally',
  };
  const spaces: TrailSpace[] = [hub];
  const links: TrailLink[] = [];
  let counter = 0;
  const place = (
    kind: SpaceKind,
    role: SpaceRole,
    spoke: number,
    x: number,
    z: number,
    from: string | null,
  ): TrailSpace => {
    const { siteId, name } = siteAndNameFor(kind);
    const space: TrailSpace = {
      id: `s${spoke}-${++counter}`,
      name,
      kind,
      role,
      spoke,
      x: Math.round(x * 100) / 100,
      z: Math.round(z * 100) / 100,
      tech: techFor(Math.hypot(x, z), rnd),
      blurb: blurbFor(kind),
      siteId,
      patronId: patronFor(siteId, kind),
    };
    spaces.push(space);
    if (from) links.push({ a: from, b: space.id });
    return space;
  };

  const base = rnd() * Math.PI * 2;
  const spokeCount = 3;
  // A linear spur always runs on the first spoke; sometimes one other spoke
  // also runs a chain, so a route mixes clusters and lines but is never all line.
  const secondSpur = rnd() < 0.4 ? 2 + Math.floor(rnd() * 2) : 0;
  for (let spoke = 1; spoke <= spokeCount; spoke++) {
    const angle = base + ((spoke - 1) * Math.PI * 2) / spokeCount + (rnd() - 0.5) * 0.34;
    const out = { x: Math.cos(angle), z: Math.sin(angle) };
    const reach = SPOKE_LENGTH + (rnd() - 0.5) * 6;
    const gatewayKind: SpaceKind = spoke === 1 ? 'trader' : spoke === 2 ? 'salvage' : SPACE_KINDS[Math.floor(rnd() * SPACE_KINDS.length)];
    const gateway = place(
      gatewayKind,
      'gateway',
      spoke,
      out.x * reach,
      out.z * reach,
      'hub',
    );

    // Tight cluster around the gateway: to the sides and back, never out along
    // the spur, so the group stays compact and the way out stays clear.
    const satellites = rnd() > 0.55 ? 3 : 2;
    const offsets = satellites === 2 ? [2.05, -2.05] : [2.1, -2.1, Math.PI];
    for (const offset of offsets) {
      const a = angle + offset + (rnd() - 0.5) * 0.16;
      const r = CLUSTER_MIN + rnd() * (CLUSTER_MAX - CLUSTER_MIN);
      const kind = SPACE_KINDS[Math.floor(rnd() * SPACE_KINDS.length)];
      place(
        kind,
        'cluster',
        spoke,
        gateway.x + Math.cos(a) * r,
        gateway.z + Math.sin(a) * r,
        gateway.id,
      );
    }

    // Linear spur: a chain that walks out from the gateway one place at a time.
    if (spoke === 1 || spoke === secondSpur) {
      const steps = 2 + (rnd() > 0.5 ? 1 : 0);
      let prev = gateway;
      let heading = angle;
      for (let i = 0; i < steps; i++) {
        heading += (rnd() - 0.5) * 0.32;
        const step = SPUR_STEP + (rnd() - 0.5) * 2;
        const kind = SPACE_KINDS[Math.floor(rnd() * SPACE_KINDS.length)];
        prev = place(
          kind,
          'spur',
          spoke,
          prev.x + Math.cos(heading) * step,
          prev.z + Math.sin(heading) * step,
          prev.id,
        );
      }
    }
  }

  return { seed: s, spaces, links };
}

/** The place the walker stands in, or null when it is out on the dust. */
export function spaceAt(trail: Trail, x: number, z: number): TrailSpace | null {
  let best: TrailSpace | null = null;
  let bestD = Infinity;
  for (const space of trail.spaces) {
    const d = Math.hypot(space.x - x, space.z - z);
    const reach = space.kind === 'hub' ? HUB_ENTER : SPACE_ENTER;
    if (d <= reach && d < bestD) {
      best = space;
      bestD = d;
    }
  }
  return best;
}

/** Shortest chain of place ids from one place to another, or [] if none. */
export function routeBetween(trail: Trail, fromId: string, toId: string): string[] {
  if (fromId === toId) return [fromId];
  const near = new Map<string, string[]>();
  for (const link of trail.links) {
    near.set(link.a, [...(near.get(link.a) ?? []), link.b]);
    near.set(link.b, [...(near.get(link.b) ?? []), link.a]);
  }
  const prev = new Map<string, string | null>([[fromId, null]]);
  const queue = [fromId];
  while (queue.length) {
    const id = queue.shift() as string;
    for (const next of near.get(id) ?? []) {
      if (prev.has(next)) continue;
      prev.set(next, id);
      if (next === toId) {
        const path = [next];
        let cur: string | null = id;
        while (cur) {
          path.unshift(cur);
          cur = prev.get(cur) ?? null;
        }
        return path;
      }
      queue.push(next);
    }
  }
  return [];
}

/**
 * What a salvage or cache space gives the crew. The same place pays the same.
 * The face here tips the crew +1 scrap when they are friendly or better.
 */
export function siteYield(space: TrailSpace, seed: number, expert = false, standing = 0): Cost {
  const h = hash(normSeed(seed), space.id);
  const tech = Math.min(6, Math.max(1, space.tech)) as TechLevel;
  const base = space.kind === 'cache' ? 3 + (h % 2) : 2 + (h % 3);
  const warm = standing >= 1 ? 1 : 0;
  return { tech, amount: base + (expert ? 1 : 0) + warm };
}

/** The sites a route touches, in the order the crew meets them. Never the home site. */
export function trailSites(trail: Trail): string[] {
  const out: string[] = [];
  for (const space of trail.spaces) {
    if (space.kind === 'hub' || !space.siteId) continue;
    if (!out.includes(space.siteId)) out.push(space.siteId);
  }
  return out;
}

/** The face of a place, or undefined if the save names one that is gone. */
export const faceOf = (space: TrailSpace) => worldNpc(space.patronId);

/** A line from the relay mast, pointing at another place on the same map. */
export function relayRumor(space: TrailSpace, trail: Trail): string {
  const others = trail.spaces.filter((p) => p.id !== space.id && p.kind !== 'hub');
  if (!others.length) return 'Only static on every band.';
  const h = hash(trail.seed, space.id);
  const target = others[h % others.length];
  const lines = [
    `Static, then a voice: ${target.name} is still standing. Someone was seen near it this week.`,
    `A carrier wave from ${target.name}. No words, just a beacon on the hour.`,
    `Old traffic mentions ${target.name}. Worth a look if the crew has room.`,
  ];
  return lines[h % lines.length];
}
