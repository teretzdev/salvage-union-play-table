import { describe, expect, it } from 'vitest';
import {
  CLUSTER_MAX,
  KIND_INFO,
  MIN_GAP,
  SPACE_KINDS,
  SPOKE_LENGTH,
  defaultTrailSeed,
  generateTrail,
  mulberry32,
  relayRumor,
  routeBetween,
  siteYield,
  spaceAt,
  trailSites,
  type Trail,
} from './trail';
import { SITES, worldNpc } from '../data/world';

const all = (trail: Trail) => trail.spaces;
const byId = (trail: Trail, id: string) => trail.spaces.find((s) => s.id === id);

describe('the open trail map', () => {
  it('is the same map for the same seed', () => {
    expect(generateTrail(1234)).toEqual(generateTrail(1234));
    expect(generateTrail(1234)).not.toEqual(generateTrail(1235));
  });

  it('seeded random generator is stable', () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('puts the crawler at the hub and keeps every spoke tight', () => {
    for (let seed = 1; seed <= 24; seed++) {
      const trail = generateTrail(seed);
      const hub = byId(trail, 'hub');
      expect(hub).toBeDefined();
      expect(hub).toMatchObject({ kind: 'hub', x: 0, z: 0 });
      const gateways = all(trail).filter((s) => s.role === 'gateway');
      expect(gateways).toHaveLength(3);
      for (const gateway of gateways) {
        // Every gateway sits one short spoke from the hub.
        expect(Math.hypot(gateway.x, gateway.z)).toBeGreaterThan(SPOKE_LENGTH - 5);
        expect(Math.hypot(gateway.x, gateway.z)).toBeLessThan(SPOKE_LENGTH + 5);
        const cluster = all(trail).filter((s) => s.spoke === gateway.spoke && s.role === 'cluster');
        expect(cluster.length).toBeGreaterThanOrEqual(2);
        expect(cluster.length).toBeLessThanOrEqual(3);
        for (const space of cluster) {
          // Grouped tightly: every cluster place is near its gateway.
          expect(Math.hypot(space.x - gateway.x, space.z - gateway.z)).toBeLessThanOrEqual(CLUSTER_MAX + 0.5);
        }
      }
    }
  });

  it('has a linear spur at times (chain of places, one step at a time)', () => {
    let trailsWithSpur = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const trail = generateTrail(seed);
      const spurs = all(trail).filter((s) => s.role === 'spur');
      if (!spurs.length) continue;
      trailsWithSpur += 1;
      const gateway = all(trail).find((s) => s.role === 'gateway' && s.spoke === spurs[0].spoke)!;
      // Each spur place links to the previous one, not to the gateway, after the first.
      const first = spurs[0];
      expect(trail.links.some((l) => (l.a === gateway.id && l.b === first.id) || (l.b === gateway.id && l.a === first.id))).toBe(true);
      expect(spurs.length).toBeGreaterThanOrEqual(2);
    }
    // Some routes carry a spur, and the first spoke always does; none is a plain line.
    expect(trailsWithSpur).toBe(24);
    const withSpur = generateTrail(1);
    const spokesWithSpur = new Set(all(withSpur).filter((s) => s.role === 'spur').map((s) => s.spoke));
    expect(spokesWithSpur.size).toBeLessThan(3);
  });

  it('keeps places apart and connected, with a trader and a salvage on every route', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const trail = generateTrail(seed);
      const spaces = all(trail);
      const ids = new Set(spaces.map((s) => s.id));
      expect(ids.size).toBe(spaces.length);
      expect(trail.links.every((l) => ids.has(l.a) && ids.has(l.b))).toBe(true);
      expect(new Set(spaces.map((s) => s.name)).size).toBe(spaces.length);
      for (let i = 0; i < spaces.length; i++) {
        for (let j = i + 1; j < spaces.length; j++) {
          expect(Math.hypot(spaces[i].x - spaces[j].x, spaces[i].z - spaces[j].z)).toBeGreaterThanOrEqual(MIN_GAP);
        }
      }
      const kinds = new Set(spaces.map((s) => s.kind));
      expect(kinds.has('trader')).toBe(true);
      expect(kinds.has('salvage')).toBe(true);
      for (const space of spaces) {
        expect(KIND_INFO[space.kind]).toBeDefined();
        expect(space.tech).toBeGreaterThanOrEqual(1);
        expect(space.tech).toBeLessThanOrEqual(6);
        if (space.kind === 'hub') continue;
        expect(SPACE_KINDS).toContain(space.kind);
        expect(routeBetween(trail, 'hub', space.id).length).toBeGreaterThanOrEqual(2);
        expect(routeBetween(trail, space.id, 'hub')[0]).toBe(space.id);
      }
      expect(routeBetween(trail, 'hub', 'hub')).toEqual(['hub']);
      expect(routeBetween(trail, 'hub', 'nowhere')).toEqual([]);
    }
  });

  it('finds the place the walker stands in', () => {
    const trail = generateTrail(9);
    const trader = all(trail).find((s) => s.kind === 'trader')!;
    expect(spaceAt(trail, trader.x, trader.z)?.id).toBe(trader.id);
    expect(spaceAt(trail, 0, 0)?.kind).toBe('hub');
    expect(spaceAt(trail, 400, 400)).toBeNull();
  });

  it('pays the same yield for the same place, and more with Expert Salvager', () => {
    const trail = generateTrail(5);
    const wreck = all(trail).find((s) => s.kind === 'salvage')!;
    const plain = siteYield(wreck, trail.seed);
    expect(siteYield(wreck, trail.seed)).toEqual(plain);
    expect(plain.amount).toBeGreaterThanOrEqual(2);
    expect(plain.tech).toBe(wreck.tech);
    expect(siteYield(wreck, trail.seed, true).amount).toBe(plain.amount + 1);
    // A friendly face at the place tips the crew one more scrap.
    expect(siteYield(wreck, trail.seed, false, 1).amount).toBe(plain.amount + 1);
    expect(siteYield(wreck, trail.seed, false, -2)).toEqual(plain);
  });

  it('ties every place to a site and one of its faces', () => {
    const siteIds = SITES.filter((s) => s.id !== 'crawler').map((s) => s.id);
    for (let seed = 1; seed <= 20; seed++) {
      const trail = generateTrail(seed);
      const hub = all(trail).find((s) => s.kind === 'hub')!;
      expect(hub.siteId).toBe('crawler');
      expect(hub.patronId).toBe('tally');
      for (const space of all(trail)) {
        if (space.kind === 'hub') continue;
        expect(siteIds).toContain(space.siteId);
        const face = worldNpc(space.patronId);
        expect(face).toBeDefined();
        expect(face?.siteId).toBe(space.siteId);
      }
      // Traders and wrecks carry the site name on the sign.
      for (const space of all(trail)) {
        if (space.kind !== 'trader' && space.kind !== 'salvage') continue;
        const site = SITES.find((s) => s.id === space.siteId)!;
        expect(space.name).toContain(site.name);
      }
      // A route touches several sites, and never home.
      const sites = trailSites(trail);
      expect(sites.length).toBeGreaterThanOrEqual(3);
      expect(new Set(sites).size).toBe(sites.length);
      expect(sites).not.toContain('crawler');
      expect(sites.every((id) => siteIds.includes(id))).toBe(true);
    }
  });

  it('names another place in a relay rumour', () => {
    const trail = generateTrail(11);
    const relay = all(trail).find((s) => s.role === 'spur' || s.role === 'cluster' || s.role === 'gateway')!;
    const others = all(trail).filter((s) => s.id !== relay.id && s.kind !== 'hub');
    const line = relayRumor(relay, trail);
    expect(others.some((s) => line.includes(s.name))).toBe(true);
  });

  it('gives a pilot a stable default route seed', () => {
    expect(defaultTrailSeed('soldier')).toBe(defaultTrailSeed('soldier'));
    expect(defaultTrailSeed('soldier')).toBeGreaterThanOrEqual(10000);
    expect(defaultTrailSeed('scout')).not.toBe(defaultTrailSeed('soldier'));
  });
});
