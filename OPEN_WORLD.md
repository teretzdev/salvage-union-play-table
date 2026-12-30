# Open trail — map, spaces, economy and skillset

This file defines the open-world slice that starts at the crawler.
The crawler is the hub. The trail is the ground around it.

## Map and spaces

- **Hub and spoke.** Crawler #279 stands at `0, 0`. Three spokes run out from it.
  Each spoke ends in a gateway place about 30 m from the hub.
- **Tight groups.** Each gateway holds a cluster of 2–3 places, 8.5–12 m from
  the gateway. Places stand on the sides and back of the gateway, so the way
  out stays clear. No two places on a route stand closer than 7 m.
- **Linear at times.** At least one spoke carries a linear spur: 2–3 places in a
  chain, about 11 m apart, one after the other. Sometimes a second spoke has one.
- **Seeded.** A route comes from a seed (`src/world/trail.ts`). The same seed
  always makes the same map. A run keeps its seed in the save; `New route`
  picks a new seed and clears what was used up.
- **Places.** Every place is one of five kinds:

  | Kind | What it does | Used up |
  | --- | --- | --- |
  | Trader | Sells Systems and Modules for scrap | no |
  | Salvage | Strip a wreck for scrap of its Tech Level | yes |
  | Camp | Rest by the fire: Pilot Stress down 2 | yes |
  | Relay | Listen in: a rumour that names another place on the route | no |
  | Cache | Open a sealed cache for more scrap than a wreck | yes |

- **Walking.** The pilot's frame walks the map: W/S or the arrow keys move,
  A/D or the arrow keys turn. Phone controls are four hold buttons. The frame
  enters a place when it stands 7.5 m from its centre (12 m for the hub).
  The minimap shows the same map, with the frame as a white arrow.
- **Sites and faces.** Every place on the trail belongs to one of the five
  world sites (not the crawler) and to a face who works there. The hub is the
  crawler and its face is Tally. A trader is the site's stall, a wreck its
  wreck, and so on: the place name carries the site name. The place keeps the
  site's `siteId` and a `patronId` on the trail map.
- **What is saved.** The route seed and the place ids used up so far live in
  the campaign save (`campaign.trail`). The map is never stored: it is always
  rebuilt from the seed.

## Sites, standing and the job board

- **Standing sets prices.** A trader asks 3 × salvage value from a Wary face,
  2 × from a Friendly one, and 4 × from a Cold one. The crawler Quartermaster
  asks by Tally's standing. `tradeMarkup(standing)` gives the number;
  `buyCostOf(name, markup)` and `buyItem(c, name, markup)` take it.
- **Standing tips the salvage.** A wreck or cache at a place whose face is
  Friendly or better gives 1 more scrap (`siteYield(..., standing)`).
- **A favour is remembered once.** The first strip, cache, purchase or camp
  rest at a place raises standing with that place's face by 1, up to Ally
  (`helpAtSite`). The place is then marked used up on the route, so later
  visits do not raise it again.
- **The trail feeds the job board.** A job board deals first from the sites
  on the current route (`routeSites`, `trailSites`), then fills from the other
  sites. Picking a new route (`setTrailRoute`) deals the board again. Jobs
  that post at a site on the route show an `On your trail` badge, and the
  board names the route sites above the list.

## Economy

Scrap is the only currency. It is banked by Tech Level (T1–T6), and a payment
takes scrap of the item's Tech Level or higher, cheapest first.

Sources:
- Job pay and salvage from action scenes (unchanged).
- Trail salvage: 2–4 scrap at the place's Tech Level.
- Trail cache: 3–4 scrap at the place's Tech Level.

Sinks:
- Upkeep: 5 scrap at T3 each week.
- Repair: 1 scrap per 2 SP, or the chassis repair cost.
- Crawler Tech Level: 4 × current level scrap.
- Workshop: craft a part for 2 × salvage value.
- Quartermaster (on the crawler) and trail traders: buy a part for 2–4 × salvage value, set by the face's standing.
- Mech bay: break a part down for 1 × salvage value.

So crafting is always cheaper than buying. A trader is the fast way to gear when
the workshop lacks the Tech Level or the crew lacks time.

## Skillset

- Each pregen brings a role and Pilot Abilities. Abilities act in a scene as before.
- **Expert Salvager** (passive) adds +1 scrap at every trail wreck and cache.
  This is the first place the pilot's skillset changes the map.
- Gear matters too: the frame on the trail shows mounted Systems and Modules,
  and the run's own fit walks with it.
- Still to define and code: one ability per space (for example, a trader who
  opens better stock to a Talk Shop pilot), gear that opens blocked places,
  and a skillset tag on each place.

## Still missing

- Collision with props (the frame walks through crates and pads for now).
- Leaving the walkways costs nothing yet; dust has no hazard.
- Counting scrap from trail places in the campaign log is done by the strip
  action itself; a summary line per route is not written yet.
- Fights out on the trail: places are safe for now.
- A full crawler interior on the trail (the hub is a gate and a signpost, not
  the walking hull).
