import { describe, expect, it } from 'vitest';
import { RANGE_BANDS, type Unit, type Weapon } from './core';
import {
  COVER_SAVE,
  HAZARD_DAMAGE,
  HAZARD_EVERY,
  OVER_LOW_COVER,
  buildField,
  coverAt,
  coverSave,
  hazardAt,
  sightLine,
  type Field,
} from './terrain';
import { beginAttack, newScene, npcActivation, player } from './scene';
import { hazards } from './realtime';
import { PREGENS } from '../data/pregens';

const gun = (traits: string[] = []): Weapon => ({
  id: 'gun',
  name: 'Autocannon',
  damage: 3,
  damageType: 'SP',
  range: 'Close',
  traits,
});

/** A gun that reaches across bands, for tests about what stands between them. */
const longGun = (traits: string[] = []): Weapon => ({ ...gun(traits), id: 'long-gun', name: 'Railgun', range: 'Long' });

const npc = (over: Partial<Unit> = {}): Unit => ({
  id: 'npc-1',
  name: 'Raider',
  side: 'npc',
  kind: 'mech',
  range: 'Close',
  sp: 12,
  maxSp: 12,
  hp: 12,
  maxHp: 12,
  ep: 10,
  maxEp: 10,
  heat: 0,
  heatCap: 10,
  stress: 0,
  stressCap: 10,
  tech: 2,
  salvage: 2,
  cargo: 0,
  weapons: [gun()],
  traits: [],
  systems: [],
  modules: [],
  critTable: 'standard',
  shutdown: false,
  destroyed: false,
  aggression: 0,
  ...over,
});

/** The pilot's own band is always in reach of the pilot's own gun. */
const scene = (field?: ReturnType<typeof buildField>) => {
  const base = newScene(PREGENS[0], 'Test field', [npc()], 4242, { field });
  const band = player(base).range;
  return {
    ...base,
    units: base.units.map((u) => (u.id === 'npc-1' ? { ...u, range: band } : u)),
  };
};

const field = (band: Unit['range'], side: 'union' | 'npc', kind: 'wall' | 'rock' | 'fire', id = 'x') =>
  kind === 'fire'
    ? { covers: [], hazards: [{ id, band, kind: 'fire' as const }] }
    : { covers: [{ id, band, side, kind }], hazards: [] };

describe('the field a job is fought on', () => {
  it('lays out the same field for the same seed and job', () => {
    expect(buildField(99, 'toll-road')).toEqual(buildField(99, 'toll-road'));
    expect(buildField(99, 'toll-road')).not.toEqual(buildField(99, 'dead-relay'));
  });

  it('always gives both sides something to kneel behind', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const laid = buildField(seed, `job-${seed}`);
      expect(laid.covers.some((c) => c.side === 'union')).toBe(true);
      expect(laid.covers.some((c) => c.side === 'npc')).toBe(true);
      for (const cover of laid.covers) expect(RANGE_BANDS).toContain(cover.band);
    }
  });

  it('finds the cover a side holds in a band', () => {
    const laid = field('Medium', 'union', 'wall');
    expect(coverAt(laid, 'Medium', 'union')?.kind).toBe('wall');
    expect(coverAt(laid, 'Medium', 'npc')).toBeNull();
    expect(coverAt(laid, 'Far', 'union')).toBeNull();
    expect(coverAt(undefined, 'Medium', 'union')).toBeNull();
  });

  it('takes points off a shot, and lets blast and snipe gear over the top', () => {
    const laid = field('Close', 'npc', 'wall');
    expect(coverSave(gun(), laid, 'Close', 'npc')?.amount).toBe(COVER_SAVE.wall);
    expect(coverSave(gun(['Area Effect (2)']), laid, 'Close', 'npc')?.amount).toBe(0);
    expect(coverSave(gun(['Snipe']), laid, 'Close', 'npc')?.ignored).toBe(true);
    expect(coverSave(gun(), laid, 'Long', 'npc')).toBeNull();
  });

  it('reads the bad ground, and what one tick of it costs', () => {
    const laid = field('Long', 'union', 'fire');
    const hazard = hazardAt(laid, 'Long');
    expect(hazard?.kind).toBe('fire');
    expect(HAZARD_DAMAGE[hazard!.kind]).toBe(2);
    expect(hazardAt(laid, 'Close')).toBeNull();
  });
});

describe('line of sight', () => {
  const wall: Field = { covers: [{ id: 'w', band: 'Medium', side: 'npc', kind: 'wall' }], hazards: [] };
  const rock: Field = { covers: [{ id: 'r', band: 'Medium', side: 'union', kind: 'rock' }], hazards: [] };

  it('stops the shot at tall cover in a band between the two', () => {
    const sight = sightLine(longGun(), wall, 'Close', 'Long');
    expect(sight.clear).toBe(false);
    expect(sight.blocker?.kind).toBe('wall');
    expect(sight.crossed).toEqual(['Medium']);
  });

  it('costs a point to shoot over low cover', () => {
    const sight = sightLine(longGun(), rock, 'Close', 'Long');
    expect(sight.clear).toBe(true);
    expect(sight.penalty).toBe(OVER_LOW_COVER);
  });

  it('finds nothing on the ray when no band lies between', () => {
    expect(sightLine(longGun(), wall, 'Close', 'Medium')).toEqual({
      clear: true,
      blocker: null,
      crossed: [],
      penalty: 0,
      ignored: false,
    });
    expect(sightLine(longGun(), undefined, 'Close', 'Long').clear).toBe(true);
  });

  it('lets blast and snipe gear through the wall', () => {
    expect(sightLine(longGun(['Snipe']), wall, 'Close', 'Long').clear).toBe(true);
    expect(sightLine(longGun(['Area Effect (2)']), wall, 'Close', 'Long').clear).toBe(true);
  });

  it('reads the bands from the shooter out', () => {
    const crest: Field = { covers: [{ id: 'c', band: 'Long', side: 'union', kind: 'crest' }], hazards: [] };
    expect(sightLine(longGun(), crest, 'Far', 'Close').crossed).toEqual(['Long', 'Medium']);
  });
});

describe('line of sight in the fight', () => {
  /** The crew at Close, the foe at Long, two bands apart. */
  const across = (laid: Field) => {
    const base = newScene(PREGENS[0], 'Test field', [npc({ range: 'Long', weapons: [longGun()] })], 4242, { field: laid });
    return {
      ...base,
      units: base.units.map((u) =>
        u.side === 'union' ? { ...u, range: 'Close' as const, weapons: [longGun()] } : u,
      ),
    };
  };

  it('holds the crew’s fire at a wall in the way', () => {
    const start = across({ covers: [{ id: 'w', band: 'Medium', side: 'npc', kind: 'wall' }], hazards: [] });
    const next = beginAttack(start, 'npc-1', 'long-gun');
    expect(next.pending).toBeNull();
    expect(next.log.some((l) => l.text.includes('No line of sight'))).toBe(true);
    expect(next.seed).toBe(start.seed);
  });

  it('still fires, a point down, over low cover', () => {
    const start = across({ covers: [{ id: 'r', band: 'Medium', side: 'union', kind: 'rock' }], hazards: [] });
    const next = beginAttack(start, 'npc-1', 'long-gun');
    expect(next.pending).not.toBeNull();
    expect(next.log.some((l) => l.text.includes('lost to cover in the way'))).toBe(true);
  });

  it('makes the opposition close up when cover blocks its shot', () => {
    const start = across({ covers: [{ id: 'w', band: 'Medium', side: 'union', kind: 'wreck' }], hazards: [] });
    const fired = npcActivation({ ...start, turn: 'npc' });
    expect(fired.shot).toBeNull();
    expect(fired.state.units.find((u) => u.id === 'npc-1')!.range).toBe('Medium');
    expect(fired.state.log.some((l) => l.text.includes('no line of sight'))).toBe(true);
  });
});

describe('cover in the fight', () => {
  it('costs the crew points when the target is behind it', () => {
    const start = scene(field(player(scene()).range, 'npc', 'wall'));
    const target = start.units.find((u) => u.side === 'npc')!;
    const next = beginAttack(start, target.id, player(start).weapons[0].id);
    expect(next.log.some((l) => l.text.includes(`lost to cover`))).toBe(true);
    expect(next.pending).not.toBeNull();
  });

  it('costs the opposition points when the crew is behind it', () => {
    const start = scene(field(player(scene()).range, 'union', 'rock'));
    const fired = npcActivation({ ...start, turn: 'npc' });
    expect(fired.state.log.some((l) => l.text.includes('off the incoming shot'))).toBe(true);
  });

  it('does not change a clean field', () => {
    const start = scene({ covers: [], hazards: [] });
    const target = start.units.find((u) => u.side === 'npc')!;
    const next = beginAttack(start, target.id, player(start).weapons[0].id);
    expect(next.log.some((l) => l.text.includes('lost to cover'))).toBe(false);
  });
});

describe('bad ground in the fight', () => {
  it('bites when the clock comes round, and resets', () => {
    const start = scene(field(player(scene()).range, 'union', 'fire'));
    const before = player(start).sp;

    const half = hazards(start, HAZARD_EVERY / 2);
    expect(player(half).sp).toBe(before);

    const burned = hazards(half, HAZARD_EVERY / 2);
    expect(player(burned).sp).toBe(before - HAZARD_DAMAGE.fire);
    expect(burned.log.some((l) => l.text.includes('Burning ground'))).toBe(true);
    expect(player(burned).hazardFor).toBe(HAZARD_EVERY);

    const again = hazards(burned, HAZARD_EVERY);
    expect(player(again).sp).toBe(before - HAZARD_DAMAGE.fire * 2);
  });

  it('does nothing on clean ground', () => {
    const start = scene({ covers: [], hazards: [] });
    expect(hazards(start, 10)).toBe(start);
  });
});
