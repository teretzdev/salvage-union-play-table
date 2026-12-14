// The ground the fight stands on: cover in the range bands, and bad ground that
// bites. Pure and seeded, so a job always lays out the same field, and the
// rules for using it live here rather than in the view.
import { RANGE_BANDS, nextRandom, rangeIndex, type RangeBand, type Weapon } from './core';

export type CoverKind = 'wreck' | 'wall' | 'rock' | 'crest';
export type HazardKind = 'fire' | 'unstable';

/** A piece of cover one side can kneel behind, in one range band. */
export interface Cover {
  id: string;
  band: RangeBand;
  side: 'union' | 'npc';
  kind: CoverKind;
}

/** Ground that hurts whoever stands in it. It does not pick a side. */
export interface Hazard {
  id: string;
  band: RangeBand;
  kind: HazardKind;
}

export interface Field {
  covers: Cover[];
  hazards: Hazard[];
}

/** What a piece of cover takes off an incoming shot. */
export const COVER_SAVE: Record<CoverKind, number> = { wreck: 2, wall: 2, rock: 1, crest: 1 };

/** How the cover reads in the feed. */
export const COVER_WORD: Record<CoverKind, string> = {
  wreck: 'The wreck',
  wall: 'The wall',
  rock: 'The rocks',
  crest: 'The crest',
};

/** Weapons that go over or around cover. */
const IGNORES_COVER = ['Area Effect', 'Snipe'];

/** True when the weapon's traits go straight past cover. */
const ignoresCover = (weapon: Weapon): boolean =>
  weapon.traits.some((t) => IGNORES_COVER.some((i) => t.startsWith(i)));

/** Cover tall enough to stop a shot. A rock or a crest is low: a shot goes over it. */
const STOPS_SHOT: Record<CoverKind, boolean> = { wreck: true, wall: true, rock: false, crest: false };

/** What shooting over one piece of low cover in the way costs. */
export const OVER_LOW_COVER = 1;

/** What one hazard tick costs, in SP (or HP, for a Pilot on foot). */
export const HAZARD_DAMAGE: Record<HazardKind, number> = { fire: 2, unstable: 1 };

/** How the bad ground reads in the feed. */
export const HAZARD_WORD: Record<HazardKind, string> = {
  fire: 'Burning ground',
  unstable: 'Unstable ground',
};

/** Seconds between hazard ticks. */
export const HAZARD_EVERY = 4;

/** Stable string hash, so a field depends on the job and the seed only. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const pick = <T,>(list: T[], r: number): T => list[Math.min(list.length - 1, Math.floor(r * list.length))];

/**
 * Lays out a field for one job. Each band can hold cover for the opposition
 * (the far side, where they dig in) and for the Union (the near side, which the
 * crew reaches by closing). Both sides always get at least one piece, or the
 * fight is a shooting gallery.
 */
export function buildField(seed: number, id: string): Field {
  let state = (seed ^ hash(id)) >>> 0;
  const roll = (): number => {
    const [value, next] = nextRandom(state);
    state = next;
    return value;
  };

  const covers: Cover[] = [];
  const hazards: Hazard[] = [];
  let n = 0;

  for (const band of RANGE_BANDS) {
    if (roll() < 0.6) {
      covers.push({ id: `c${n++}`, band, side: 'npc', kind: pick<CoverKind>(['rock', 'rock', 'wall', 'wreck'], roll()) });
    }
    if (roll() < 0.45) {
      covers.push({ id: `c${n++}`, band, side: 'union', kind: pick<CoverKind>(['crest', 'rock', 'wreck'], roll()) });
    }
    if (roll() < 0.4) {
      hazards.push({ id: `h${n++}`, band, kind: roll() < 0.6 ? 'fire' : 'unstable' });
    }
  }

  if (!covers.some((c) => c.side === 'union')) {
    covers.push({ id: 'c-near', band: pick(RANGE_BANDS, roll()), side: 'union', kind: 'rock' });
  }
  if (!covers.some((c) => c.side === 'npc')) {
    covers.push({ id: 'c-far', band: pick(RANGE_BANDS, roll()), side: 'npc', kind: 'wall' });
  }

  return { covers, hazards };
}

/** The best cover a side holds in a band, if any. */
export function coverAt(field: Field | undefined, band: RangeBand, side: 'union' | 'npc'): Cover | null {
  if (!field) return null;
  const here = field.covers.filter((c) => c.band === band && c.side === side);
  if (!here.length) return null;
  return here.reduce((best, c) => (COVER_SAVE[c.kind] > COVER_SAVE[best.kind] ? c : best));
}

export interface CoverSave {
  amount: number;
  cover: Cover;
  /** True when the weapon's traits go straight past it. */
  ignored: boolean;
}

/** Points a target's cover takes off a shot from the other side. */
export function coverSave(weapon: Weapon, field: Field | undefined, band: RangeBand, side: 'union' | 'npc'): CoverSave | null {
  const cover = coverAt(field, band, side);
  if (!cover) return null;
  const ignored = ignoresCover(weapon);
  return { amount: ignored ? 0 : COVER_SAVE[cover.kind], cover, ignored };
}

/** What a ray from the shooter to the target meets on the ground between them. */
export interface SightLine {
  /** False when tall cover stands between the two: there is no shot. */
  clear: boolean;
  /** The first piece of cover the ray meets, nearest the shooter. */
  blocker: Cover | null;
  /** The bands strictly between the two, read from the shooter out. */
  crossed: RangeBand[];
  /** Points the shot loses to low cover it has to shoot over. */
  penalty: number;
  /** True when the weapon's traits go through cover, so the cover counts for nought. */
  ignored: boolean;
}

/**
 * Casts the shot along the range bands. Cover in the bands strictly between the
 * shooter and the target stands on the ray: a wall or a wreck stops the shot
 * outright, and a rock or a crest costs a point to shoot over. The two units'
 * own bands are not on the ray, so a target's own cover still counts once, as a
 * save. Pure, so the same field always gives the same answer.
 */
export function sightLine(
  weapon: Weapon,
  field: Field | undefined,
  from: RangeBand,
  to: RangeBand,
): SightLine {
  const ignored = ignoresCover(weapon);
  const nothing: SightLine = { clear: true, blocker: null, crossed: [], penalty: 0, ignored };
  if (!field) return nothing;

  const a = rangeIndex(from);
  const b = rangeIndex(to);
  if (a === b) return nothing;

  const crossed = RANGE_BANDS.slice(Math.min(a, b) + 1, Math.max(a, b));
  if (a > b) crossed.reverse();

  const onRay = crossed.flatMap((band) => field.covers.filter((c) => c.band === band));
  // A low rock in front does not hide the wall behind it, so look for the
  // nearest tall cover first, and take the nearest low one only if there is none.
  const blocker = onRay.find((c) => STOPS_SHOT[c.kind]) ?? onRay[0] ?? null;
  if (!blocker || ignored) return { ...nothing, blocker, crossed };

  if (STOPS_SHOT[blocker.kind]) return { clear: false, blocker, crossed, penalty: 0, ignored };
  return { clear: true, blocker, crossed, penalty: OVER_LOW_COVER, ignored };
}

/** The bad ground in a band, if any. */
export function hazardAt(field: Field | undefined, band: RangeBand): Hazard | null {
  if (!field) return null;
  return field.hazards.find((h) => h.band === band) ?? null;
}

/** What standing in this hazard costs when the clock comes round. */
export const hazardDamage = (hazard: Hazard): number => HAZARD_DAMAGE[hazard.kind];
