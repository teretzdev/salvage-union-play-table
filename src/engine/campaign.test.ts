import { describe, expect, it } from 'vitest';
import {
  UPKEEP,
  applyScene,
  bankTotal,
  buyCostOf,
  buyItem,
  campaignUnit,
  collectScrap,
  chassisRepairCost,
  craftCostOf,
  craftItem,
  deployable,
  exportSave,
  importSave,
  loadScene,
  saveScene,
  SCENE_KEY,
  emptyBank,
  freeSlots,
  helpAtSite,
  loadCampaign,
  lootSite,
  mountItem,
  newCampaign,
  payFrom,
  payUpkeep,
  repairChassis,
  restAtCamp,
  restCrew,
  restoreStructure,
  routeSites,
  saveCampaign,
  scrapItem,
  setTrailRoute,
  slotsUsed,
  structureCost,
  tradeMarkup,
  unmountItem,
  type Campaign,
} from './campaign';
import { PREGENS } from '../data/pregens';
import { GEAR } from '../data/catalogue';
import { buildEncounter } from '../data/npcs';
import { newScene } from './scene';
import { standingOf } from './missions';
import { generateTrail, trailSites } from '../world/trail';

const soldier = () => PREGENS.find((p) => p.id === 'soldier')!;

const funded = (amounts: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, number>>): Campaign => ({
  ...newCampaign(soldier()),
  scrap: { ...emptyBank(), ...amounts },
});

describe('a new run', () => {
  it('mounts everything the pregen rolls out with and can deploy', () => {
    const c = newCampaign(soldier());
    expect(c.systems.length).toBeGreaterThan(0);
    expect(c.sp).toBe(soldier().mech.maxSp);
    expect(c.stores).toEqual([]);
    expect(bankTotal(c.scrap)).toBe(0);
    expect(deployable(c)).toBe(true);
  });

  it('fields exactly the mounted gear in a scene', () => {
    const c = newCampaign(soldier());
    const unit = campaignUnit(c, soldier());
    expect(unit.systems).toEqual(c.systems);
    expect(unit.weapons.map((w) => w.name)).toContain('30mm Autocannon');
    expect(unit.weapons.map((w) => w.name)).toContain('Ramming/Improvised');

    const stripped: Campaign = { ...c, systems: c.systems.filter((n) => n !== '30mm Autocannon') };
    expect(campaignUnit(stripped, soldier()).weapons.map((w) => w.name)).not.toContain('30mm Autocannon');
  });
});

describe('scrap', () => {
  it('pays with the lowest Tech Level that will do, and refuses when short', () => {
    const bank = { ...emptyBank(), 2: 3, 3: 5 };
    expect(payFrom(bank, 2, 4)).toEqual({ ...emptyBank(), 2: 0, 3: 4 });
    expect(payFrom(bank, 1, 4)).toEqual({ ...emptyBank(), 3: 4 });
    expect(payFrom(bank, 3, 6)).toBeNull();
    expect(payFrom(bank, 4, 1)).toBeNull();
  });

  it('charges upkeep from Tech 3 or better', () => {
    const paid = payUpkeep(funded({ 3: 5 }));
    expect(paid.upkeepPaid).toBe(true);
    expect(payUpkeep(funded({ 3: 4 }))).toEqual(funded({ 3: 4 }));
    expect(payUpkeep(funded({ 4: 5 })).upkeepPaid).toBe(true);
    expect(UPKEEP).toEqual({ tech: 3, amount: 5 });
  });

  it('breaks gear down for its salvage value at its own Tech Level', () => {
    const c = funded({});
    const after = scrapItem(c, 'Comms Module');
    const salvage = GEAR['Comms Module'].salvage;
    expect(after.scrap[1]).toBe(salvage);
    expect(after.modules).not.toContain('Comms Module');
  });
});

describe('downtime spend', () => {
  it('crafts at twice the salvage value and racks the part', () => {
    const price = craftCostOf('Floodlights');
    expect(price).toEqual({ tech: 1, amount: GEAR['Floodlights'].salvage * 2 });

    const poor = newCampaign(soldier());
    expect(craftItem(poor, 'Floodlights')).toEqual(poor);

    const crafted = craftItem(funded({ 1: 4 }), 'Floodlights');
    expect(crafted.stores).toContain('Floodlights');
    expect(crafted.scrap[1]).toBe(0);
    expect(crafted.log[crafted.log.length - 1].text).toContain('Floodlights crafted');
  });

  it('mounts only into free chassis slots', () => {
    const room = freeSlots(newCampaign(soldier()), soldier());
    expect(room.systems).toBe(soldier().mech.sysSlots - slotsUsed(newCampaign(soldier()).systems));

    const big: Campaign = { ...funded({ 3: 40 }), stores: ['Missile Pod'] };
    expect(mountItem(big, soldier(), 'Missile Pod')).toEqual(big);

    const small: Campaign = { ...funded({ 1: 40 }), stores: ['Floodlights'] };
    const mounted = mountItem(small, soldier(), 'Floodlights');
    expect(mounted.systems).toContain('Floodlights');
    expect(mounted.stores).toEqual([]);
  });

  it('pulls gear back onto the shelf and frees its slots', () => {
    const c = newCampaign(soldier());
    const pulled = unmountItem(c, 'Locomotion System');
    expect(pulled.systems).not.toContain('Locomotion System');
    expect(pulled.stores).toContain('Locomotion System');
    expect(freeSlots(pulled, soldier()).systems).toBe(freeSlots(c, soldier()).systems + GEAR['Locomotion System'].slots);
  });

  it('repairs a wrecked chassis for its salvage value at its Tech Level', () => {
    const cost = chassisRepairCost(soldier());
    const wreck: Campaign = { ...funded({ 3: cost.amount }), sp: 0, chassisDamaged: true };
    expect(deployable(wreck)).toBe(false);

    const fixed = repairChassis(wreck, soldier());
    expect(fixed.sp).toBe(1);
    expect(fixed.chassisDamaged).toBe(false);
    expect(fixed.scrap[3]).toBe(0);
    expect(deployable(fixed)).toBe(true);

    const broke: Campaign = { ...wreck, scrap: emptyBank() };
    expect(repairChassis(broke, soldier())).toEqual(broke);
  });

  it('welds Structure at 1 scrap per 2 SP, capped at the chassis maximum', () => {
    const cost = structureCost(soldier(), 2);
    expect(cost.amount).toBe(1);

    const dented: Campaign = { ...funded({ 3: 1 }), sp: soldier().mech.maxSp - 2 };
    const welded = restoreStructure(dented, soldier(), 2);
    expect(welded.sp).toBe(soldier().mech.maxSp);
    expect(welded.scrap[3]).toBe(0);

    const short: Campaign = { ...funded({ 3: 1 }), sp: 5 };
    expect(restoreStructure(short, soldier(), 20)).toEqual(short);

    const generous: Campaign = { ...funded({ 3: 30 }), sp: 5 };
    expect(restoreStructure(generous, soldier(), 99).sp).toBe(soldier().mech.maxSp);
  });

  it('rests the crew for free, as the downtime rules allow', () => {
    const hurt: Campaign = { ...newCampaign(soldier()), pilotHp: 2, pilotStress: 7 };
    const rested = restCrew(hurt, soldier());
    expect(rested.pilotHp).toBe(soldier().pilot.hp);
    expect(rested.pilotStress).toBe(0);
    expect(bankTotal(rested.scrap)).toBe(0);
  });
});

describe('coming back from a scene', () => {
  const played = (overrides: { sp: number; outcome: 'won' | 'lost' }) => {
    const pregen = soldier();
    const base = newCampaign(pregen);
    let scene = newScene(pregen, 'Corpo Lance', buildEncounter('corpo-lance'), 5, {
      unit: campaignUnit(base, pregen),
    });
    scene = {
      ...scene,
      status: overrides.outcome === 'won' ? 'won' : 'lost',
      phase: 'aftermath',
      scrap: overrides.outcome === 'won' ? [{ tech: 2, amount: 6, source: 'wreck' }] : [],
      units: scene.units.map((u) =>
        u.id === scene.playerId
          ? { ...u, sp: overrides.sp, systems: u.systems.filter((n) => n !== 'Locomotion System') }
          : u,
      ),
      pilot: { ...scene.pilot, hp: 4, stress: 3 },
    };
    return applyScene(base, pregen, scene);
  };

  it('carries damage, pilot state and lost gear back to the crawler', () => {
    const after = played({ sp: 9, outcome: 'won' });
    expect(after.sp).toBe(9);
    expect(after.pilotHp).toBe(4);
    expect(after.pilotStress).toBe(3);
    expect(after.systems).not.toContain('Locomotion System');
    expect(after.chassisDamaged).toBe(false);
    expect(after.week).toBe(2);
    expect(after.upkeepPaid).toBe(false);
    expect(after.scenes[0]).toEqual({ name: 'Corpo Lance', outcome: 'won', scrap: 6 });
  });

  it('banks winnings by Tech Level on a win, and nothing on a loss', () => {
    expect(played({ sp: 9, outcome: 'won' }).scrap[2]).toBe(6);
    expect(bankTotal(played({ sp: 9, outcome: 'lost' }).scrap)).toBe(0);
  });

  it('grounds the chassis at 0 SP until it is repaired', () => {
    const after = played({ sp: 0, outcome: 'lost' });
    expect(after.chassisDamaged).toBe(true);
    expect(deployable(after)).toBe(false);
  });

  it('moves the patron\u2019s standing when a board job is settled', () => {
    const pregen = soldier();
    const base = newCampaign(pregen);
    const mission = base.board[0];
    const scene = {
      ...newScene(pregen, 'Raider Sweep', buildEncounter(mission.encounterId), 9, {
        unit: campaignUnit(base, pregen),
        missionId: mission.id,
      }),
      status: 'won' as const,
      phase: 'aftermath' as const,
      scrap: [],
    };

    const after = applyScene(base, pregen, scene);
    expect(standingOf(after.standing, mission.patronId)).toBe(1);
    expect(after.week).toBe(2);
    expect(after.board.every((m) => m.id.startsWith('w2-'))).toBe(true);
    expect(after.log.some((line) => line.text.includes('marks the job done'))).toBe(true);

    const failed = applyScene(base, pregen, { ...scene, status: 'lost' });
    expect(standingOf(failed.standing, mission.patronId)).toBe(-1);
  });
});

describe('save and load', () => {
  const fakeStore = () => {
    const map = new Map<string, string>();
    return {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => void map.set(key, value),
      removeItem: (key: string) => void map.delete(key),
    };
  };

  it('round-trips a run through storage', () => {
    const store = fakeStore();
    const c = craftItem(funded({ 1: 10 }), 'Floodlights');
    expect(saveCampaign(c, store)).toBe(true);
    expect(loadCampaign(store)).toEqual(c);
  });

  it('ignores garbage and empty slots', () => {
    const store = fakeStore();
    expect(loadCampaign(store)).toBeNull();
    store.setItem('salvage-union:crawler:v1', '{"nope":true}');
    expect(loadCampaign(store)).toBeNull();
    store.setItem('salvage-union:crawler:v1', 'not json');
    expect(loadCampaign(store)).toBeNull();
  });

  it('rejects a save with a broken scrap bank', () => {
    const store = fakeStore();
    const c = newCampaign(soldier());
    saveCampaign({ ...c, scrap: { ...emptyBank(), 2: -3 } }, store);
    expect(loadCampaign(store)).toBeNull();
  });
});

describe('save files and resumable fights', () => {
  const store = () => {
    const map = new Map<string, string>();
    return {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => void map.set(key, value),
      removeItem: (key: string) => void map.delete(key),
    };
  };

  it('round-trips a run through an exported file', () => {
    const c = craftItem(funded({ 1: 10 }), 'Floodlights');
    expect(importSave(exportSave(c))).toEqual(c);
  });

  it('refuses a file that is not a run', () => {
    expect(importSave('nope')).toBeNull();
    expect(importSave('{"campaign":{"version":9}}')).toBeNull();
    expect(importSave('{"campaign":{"version":1,"pilotId":"soldier"}}')).toBeNull();
  });

  it('keeps an unfinished scene so a reload resumes the same fight', () => {
    const map = store();
    const s = newScene(soldier(), 'Raider Sweep', buildEncounter('raider-sweep'), 7);
    expect(saveScene(s, map)).toBe(true);
    expect(loadScene(map)).toEqual(s);
    saveScene(null, map);
    expect(loadScene(map)).toBeNull();
  });

  it('ignores junk in the scene slot', () => {
    const map = store();
    map.setItem(SCENE_KEY, '{"version":1,"scene":{"title":7}}');
    expect(loadScene(map)).toBeNull();
  });

  it('backs a scene with a default objective when an older save has none', () => {
    const map = store();
    const s = newScene(soldier(), 'Raider Sweep', buildEncounter('raider-sweep'), 7);
    const { objective, volleys, bonus, ...rest } = s;
    void objective;
    void volleys;
    void bonus;
    map.setItem(SCENE_KEY, JSON.stringify({ version: 1, scene: rest }));
    const back = loadScene(map);
    expect(back?.objective).toEqual({ kind: 'destroy' });
    expect(back?.volleys).toBe(0);
  });

  it('gives a save from before the job board a full board and no grudges', () => {
    const map = store();
    const c = newCampaign(soldier());
    const { board, standing, ...old } = c;
    void board;
    void standing;
    map.setItem('salvage-union:crawler:v1', JSON.stringify(old));
    const back = loadCampaign(map);
    expect(back?.board.length).toBe(c.board.length);
    expect(back?.board[0].encounterId).toBeTruthy();
    expect(back?.standing).toEqual({});
  });
});

describe('the crawler shop and the open trail', () => {
  it('sells a part at three times salvage value and racks it on the shelf', () => {
    const item = GEAR['Floodlights'];
    const price = buyCostOf('Floodlights');
    expect(price).toEqual({ tech: item.tech, amount: item.salvage * 3 });
    const rich: Campaign = { ...newCampaign(soldier()), scrap: { ...emptyBank(), [price.tech]: price.amount } };
    const bought = buyItem(rich, 'Floodlights');
    expect(bought.stores).toEqual(['Floodlights']);
    expect(bankTotal(bought.scrap)).toBe(0);
    expect(bought.log[bought.log.length - 1].text).toContain('bought');
  });

  it('will not sell when the bank is short', () => {
    const poor = newCampaign(soldier());
    expect(buyItem(poor, 'Floodlights')).toBe(poor);
    const item = GEAR['Mini Mortar'];
    const short: Campaign = {
      ...newCampaign(soldier()),
      scrap: { ...emptyBank(), [item.tech]: buyCostOf('Mini Mortar').amount - 1 },
    };
    expect(buyItem(short, 'Mini Mortar')).toBe(short);
  });

  it('banks scrap found on the trail and keeps the route with its used places', () => {
    const c = newCampaign(soldier());
    expect(c.trail).toEqual({ seed: 0, looted: [] });
    const richer = collectScrap(c, { tech: 2, amount: 3 }, 'Found scrap.');
    expect(richer.scrap[2]).toBe(3);
    expect(richer.scrap[1]).toBe(0);
    const routed = setTrailRoute(richer, 4242);
    expect(routed.trail).toEqual({ seed: 4242, looted: [] });
    const used = lootSite(routed, 's1-1');
    expect(used.trail.looted).toEqual(['s1-1']);
    expect(lootSite(used, 's1-1').trail.looted).toEqual(['s1-1']);
    // the earlier campaigns are untouched
    expect(c.scrap[2]).toBe(0);
    expect(routed.scrap[2]).toBe(3);
    expect(routed.trail.looted).toEqual([]);
  });

  it('rests the pilot at a camp fire down to zero stress', () => {
    const hurt: Campaign = { ...newCampaign(soldier()), pilotStress: 3 };
    expect(restAtCamp(hurt).pilotStress).toBe(1);
    const calm: Campaign = { ...hurt, pilotStress: 1 };
    expect(restAtCamp(calm).pilotStress).toBe(0);
    const fresh: Campaign = { ...hurt, pilotStress: 0 };
    expect(restAtCamp(fresh)).toBe(fresh);
  });

  it('sets trader prices by standing: wary asks 3x, friendly 2x, cold 4x', () => {
    const item = GEAR['Floodlights'];
    expect(tradeMarkup(0)).toBe(3);
    expect(tradeMarkup(1)).toBe(2);
    expect(tradeMarkup(-1)).toBe(4);
    const price = buyCostOf('Floodlights', tradeMarkup(2));
    expect(price).toEqual({ tech: item.tech, amount: item.salvage * 2 });
    const rich: Campaign = { ...newCampaign(soldier()), scrap: { ...emptyBank(), [price.tech]: price.amount } };
    const bought = buyItem(rich, 'Floodlights', tradeMarkup(2));
    expect(bought.stores).toEqual(['Floodlights']);
    expect(bankTotal(bought.scrap)).toBe(0);
  });

  it('remembers a favour with a face and caps it at Ally', () => {
    const c = newCampaign(soldier());
    const helped = helpAtSite(c, 'cricket');
    expect(standingOf(helped.standing, 'cricket')).toBe(1);
    expect(helped.log[helped.log.length - 1].text).toContain('remembers the favour');
    expect(helpAtSite(c, 'nobody')).toBe(c);
    let ally = c;
    for (let i = 0; i < 9; i++) ally = helpAtSite(ally, 'cricket');
    expect(standingOf(ally.standing, 'cricket')).toBe(5);
    expect(helpAtSite(ally, 'cricket')).toBe(ally);
  });

  it('deals the job board from the sites on the current route', () => {
    const fresh = newCampaign(soldier());
    expect(routeSites(fresh)).toEqual([]);
    const routed = setTrailRoute(fresh, 4242);
    const sites = trailSites(generateTrail(4242));
    expect(routeSites(routed)).toEqual(sites);
    expect(routed.board.length).toBe(fresh.board.length);
    const fromRoute = routed.board.filter((m) => sites.includes(m.siteId));
    expect(fromRoute.length).toBe(Math.min(routed.board.length, sites.length));
    expect(routed.board.slice(0, fromRoute.length).every((m) => sites.includes(m.siteId))).toBe(true);
    expect(new Set(routed.board.map((m) => m.siteId)).size).toBe(routed.board.length);
    // A new route deals the board again, led by its own sites.
    const other = setTrailRoute(fresh, 5150);
    const otherSites = trailSites(generateTrail(5150));
    expect(routeSites(other)).toEqual(otherSites);
    expect(other.board.slice(0, Math.min(other.board.length, otherSites.length)).every((m) => otherSites.includes(m.siteId))).toBe(true);
  });

  it('keeps the trail in a save file and fills it in for older saves', () => {
    const c = lootSite(setTrailRoute(newCampaign(soldier()), 777), 's2-1');
    expect(importSave(exportSave(c))?.trail).toEqual({ seed: 777, looted: ['s2-1'] });
    const map = new Map<string, string>();
    const store = {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => void map.set(key, value),
      removeItem: (key: string) => void map.delete(key),
    };
    const { trail, ...old } = newCampaign(soldier());
    void trail;
    store.setItem('salvage-union:crawler:v1', JSON.stringify(old));
    expect(loadCampaign(store)?.trail).toEqual({ seed: 0, looted: [] });
  });
});

describe('a downed Pilot', () => {
  it('keeps the Mech in the bay until the Medbay fixes them', () => {
    const c: Campaign = { ...newCampaign(soldier()), pilotHp: 0 };
    expect(deployable(c)).toBe(false);

    const rested = restCrew(c, soldier());
    expect(rested.pilotHp).toBe(soldier().pilot.hp);
    expect(deployable(rested)).toBe(true);
  });
});
