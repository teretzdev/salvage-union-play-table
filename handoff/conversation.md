# Chat log — Salvage Union play table (Freebuff chat)

- Chat title: Salvage Union as a real-time React action TTRPG (play table)
- Thread / branch id: `ff48ccf4c9d8c66205049c35` (branch `freebuff/ff48ccf4c9d8c66205049c35`)
- Repo: `teretzdev/salvage-union-play-table` (formerly `teretzdev/union-walker`), branch `salvage-union-play-table`
- Work range: 2026-12-03 08:58 UTC → 2026-12-23 17:25 UTC (86 user messages, U01–U86)
- Status at handoff: working build (React + Vite + Three.js; pure, seeded, unit-tested rules engine)
- Format: Markdown. Built from the chat history reader (`search_history`).

## How complete this log is

- **Every user message (U01–U86) is verbatim**, with its UTC timestamp. Long messages (U73, U76, U84, U85, U86) are included in full.
- **Assistant replies are the full, verbatim text of the assistant's final reply for each turn**, not condensed — for 77 turns (U02–U07, U10–U25, U28–U35, U37–U58, U60–U70 and U72–U85). The reply to U86 is the closing message of this chat.
- Turns **U01, U08, U09, U26, U27, U36, U59 and U71** had no assistant text reply: the turn ended with tool calls only (the user sent the next message before a reply). For U26 the result is in the reply to U28; for U36 the loopback note is in the reply to U37; for U59 the answers are in the reply to U60; for U71 the Mech work is in the reply to U72.
- The condensed outcome of every turn is still kept in "Condensed outcomes" below.
- Progress notes (the short "I will…" lines sent between tool calls) are not reproduced. Only the final reply per turn is.
- Tool outputs are summarised in "Key tool results" with the concrete numbers, test counts, commits and verification facts that were observed.

---
## Turn-by-turn transcript

### U01 — 2026-12-03 08:58 UTC
**User:**
vould you plan out salvage union as a action ttrpg sort of game in react?

**Assistant reply:** _(No text reply — the turn ended with tool calls only. Progress notes: inspecting the workspace and templates; checking the Salvage Union SRD, mechanic and licence pages.)_

### U02 — 2026-12-03 09:00 UTC
**User:**
pull the pdf from google workspace

**Assistant reply:**
Found it — and it's unambiguous: across both connected Drive accounts there's exactly one Salvage Union file.

**The PDF**
- **Name:** Salvage Union BETA Quickstart Digital Final v1.5.pdf
- **Size:** 7.76 MB · modified 7 Aug 2024
- **File ID:** `1C74-kC_HwJhH5ioMk3wmh-7uh5hVNpVA`
- **Open it:** [Salvage Union Quickstart (Drive)](https://drive.google.com/file/d/1C74-kC_HwJhH5ioMk3wmh-7uh5hVNpVA/view)
- Both `googledrive_redeny-joggle` and `googledrive_carve-aphra` resolve to this same file, so neither account is missing a different copy.

I can't pull it down in this turn: downloading writes the bytes into the workspace, and plan mode is read-only. The Drive listing above is all the read-only access allows.

**What "pull" would do in Build mode**
1. `GOOGLEDRIVE_DOWNLOAD_FILE` for that file ID, then fetch its signed URL into `reference/` in the workspace (the URL expires in about an hour, so it's fetched immediately).
2. `pdftotext -layout` to check whether the PDF has a real text layer. A 7.8 MB quickstart is often mostly art, so if the text comes back near-empty I'd OCR it instead.
3. Pull the parts the game actually needs into a structured data file: the d20 outcome bands, Push + Heat and the Heat Check, the Reactor Overload table, the six pre-made pilots and their mechs, chassis profiles (SP/EP/Heat Capacity/System and Module slots), weapon ranges and the action economy.

Two things worth flagging before we build on it:

- **Licence.** The rules text is published under the [Salvage Union Open Game Licence 1.0b](https://leyline.press/pages/salvage-union-open-game-licence-1-0b), not public domain. A React game that implements the mechanics and uses the "Powered by Salvage" notice is the sanctioned route; the book's art and prose are not. I'd keep the rules in our own words and stashed as data, not paste pages of the quickstart into the UI — and if you want to publish it rather than keep it personal, I'd read the licence text properly first.
- **Scope.** The quickstart is a taste: core rules, six pilots, one scenario ("The Downing of the Atychos"), not the full chassis/system catalogue. That's actually a good size for a browser game — it means a complete vertical slice rather than a half-built compendium.

Say the word (and switch to Build) and I'll pull the PDF, extract the rules, and lay the React plan — screens, the roll/heat engine, and a tactical encounter loop — on top of the real text instead of the SRD summaries I was working from.

### U03 — 2026-12-03 09:01 UTC
**User:**
Switch to Build and pull that Salvage Union Quickstart PDF down, extract its text (OCR if it's image-only), and use it to ground the plan for the React game. Also tell me what the licence actually allows before we build on it.

**Assistant reply:**
**Pulled and extracted.** [Salvage Union Beta Quickstart v1.5](reference/salvage-union-quickstart-v1.5.pdf) — 7.76 MB, 57 pages — is in `reference/`. It turned out to have a **real text layer: 159,127 characters**, so no OCR was needed; `pdftotext`/tesseract weren't available and sudo is blocked in this sandbox, so I extracted with PyMuPDF in a local venv. Full text is in [reference/quickstart-text.txt](reference/quickstart-text.txt) and split per page in `reference/pages/`. The stat sidebars are printed with rotated labels, so plain extraction scrambled them — I rendered those pages and read them visually instead, and the six stat blocks now reconcile against their installed systems (Atlas cargo 26 = 20 chassis + Hauler's +6), which is a good sign the transcription is right.

**The licence, and the problem it creates.** OGL 1.0b is CC BY 4.0 plus conditions: royalty-free, you may build derivative material from all the rules, mechanics and lore, sell it, and keep the money — with attribution text, no artwork, no translations, no Leyline logos, and no claiming it's official. For **Virtual Tabletop content** it goes further and explicitly allows copying book text verbatim.

Then this, under *Limitations*: "This licence exclusively permits the creation of tabletop roleplaying game books and materials … as well a 'Virtual Tabletop' content. It does not extend to other forms of media, including but not limited to, film, TV, novels, comics, **and video games**."

So the straight answer: **a React video game is not covered.** Three ways forward —

1. **Build it as a VTT / digital play table** — this is licensed, generously, and it's what an "action TTRPG in React" actually is at a table: sheets, dice, Push, Heat, initiative, salvage. Uses the real names and stat lines legally. *My recommendation.*
2. **Build it as an original game** — the mechanics (no-modifier d20, five bands, push-for-heat) aren't copyrightable, but every Salvage Union name and term has to go. Publishable as ours.
3. **Ask Leyline** at hello@leyline.press for a video-game licence.

The engine is identical in routes 1 and 2 — only the content data and the copy change — so this doesn't have to be decided before code exists, only before shipping.

**The plan** is written up in [Salvage Union — React Game Plan](/#artifact=01a23b26-89e4-7fd9-8931-de903d5bfebe), grounded in the extracted rules rather than the SRD summaries I had before. The shape of it:

- **Engine first, React second.** Everything is pure and seedable in `src/engine/` — band lookup (1 / 2–5 / 6–10 / 11–19 / 20), Push with +2 Heat and the overload *resolving after the action lands*, heat-cap gating, Reactor Overload and Stress Overload tables, SP↔HP conversions, Critical Damage/Injury, group initiative. No modifiers anywhere, which makes the whole game a set of testable functions.
- **Range bands, not a grid.** Close/Medium/Long/Far as a strip; movement shifts one band; weapons fire at their band or closer. That's the real combat geometry and it keeps the UI honest.
- **The Mediator problem is the main design risk.** The book expects a human narrating Tough Choice and Cascade Failure. In-app those become two-or-three-option prompts and scripted NPC tactics — deterministic, no LLM inventing rules.
- **Content is already scoped by the book:** six pregens (Hauler/Atlas 30 SP through Salvager/Jackhammer), the systems and modules tables with their traits, NPC profiles, and *The Downing of the Atychos* as the first playable mission.

Two things worth knowing before we commit: this is the **2022 BETA v1.5** — the live game is 2.0 with errata, so some numbers will have moved; and the full core book is roughly thirty times this content, so the quickstart's slice is the right first build rather than a compromise I'd want to fix later.

Nothing is built yet — no code, no scaffold. Say which route you want (or say "VTT" and I'll take route 1), and I'll start at phase 0: transcribing the tables and six pregens into typed data, then the engine with tests.

### U04 — 2026-12-03 09:08 UTC
**User:**
lets try 1

**Assistant reply:**
Built it: a Salvage Union play table, licensed route — a table aid, not a packaged video game.

**[Open the preview](https://pv-ff48ccf4c9d8-agent37-b02af614-db23-42e8-a1c4-c874cf989a75.freebuff.site/)** — it's live in the right-hand panel.

**What's in it**

- **Six pregens exactly as printed** — Hauler/Atlas, Scout/Gopher, Soldier/Brawler, Hacker/Mantis, Engineer/Magpie, Salvager/Jackhammer, with extracted SP/EP/Heat/Cargo/slot stats, loadouts, abilities, keepsakes and mottos. I cross-checked the stat blocks against installed slots: Brawler's systems total 16 of 16, Mantis's modules 6 of 6, Atlas's 26 cargo = 20 chassis + Hauler's +6.
- **The real resolution loop.** One d20, five bands, no modifiers. When you fire, the die lands and **the outcome is withheld** — Push (reroll, +2 Heat, Reactor Overload Check) or take the roll. Pushing resolves the attack first, then the reactor, exactly as the book insists.
- **Heat does its job.** Firing a Hot weapon is blocked if it would breach the cap; reaching the cap or starting a turn there forces an Overload Check; the full Reactor Overload table runs (overdrive, overheat/shutdown with doubled incoming damage, module or system destroyed, meltdown). Jackhammer's Reinforced Chassis uses its own crit table instead.
- **Combat maths per the book:** mech weapons double against Pilots, Pilot weapons halve against Mechs (rounded down), Nailed It doubles, shutdown doubles, Brawler's +2 SP at Close applies before modifiers, Needle Missiles cost 1 EP.
- **Range bands, not a grid** — Far/Long/Medium/Close, one band of movement per turn, weapons fire at their band or closer.
- **Salvage and downtime** at the end of a scene: wrecked opposition scraps out at half value rounded up, then a week at the crawler restores SP/EP/HP/Stress.
- Three encounters (Raider Sweep, Corpo Lance, Wreckers) drawn from the quickstart's NPC profiles, with the required Leyline legal text in the footer.

**Verified:** 17 engine tests pass, `tsc --noEmit` clean, `vite build` succeeds (183 kB JS), dev server answers 200 on both the tunnel host and the panel host, module graph serves correctly.

Along the way the tests caught a real bug: a miss was still reporting weapon damage. `computeDamage` now returns zero on a miss. Two other failures were my own bad assertions (I had the reactor table upside down and assumed the Buzzard started out of autocannon range) — fixed in the test, not by weakening the engine.

**Not verified:** I haven't clicked through the UI in a browser, so the feel of the dice tray, the band layout and responsiveness are unchecked — that's yours to try. Also outstanding: the "Powered by Salvage" logo image itself (permitted by the licence; the required text is in place), and the rules are v1.5, which the footer states.

Files: `src/engine/` (pure rules, no React), `src/data/pregens.ts` and `src/data/npcs.ts` (all content), `src/ui/` (setup, play, sheets), reference PDF and per-page text still in `reference/`.

Natural next steps if you want them: the Atychos mission map as a campaign layer, equipment mounting/swapping during downtime, or the full systems catalogue from pp. 84–97.

### U05 — 2026-12-03 18:21 UTC
**User:**
The Thresher's Heavily Armoured and the Mirrorball's shield dome are shown to the player but not actually applied in combat, so fix those in the engine with tests. Then load the app in a real browser, play a scene through and tell me what you actually saw.

also do we have campaign?

**Assistant reply:**
Both traits now work. Screenshots from the actual play session:

![Nailed It into the Thresher](shots/thresher.png)
![The dome eating a Nailed It](shots/dome.png)

**Heavily Armoured** (Thresher, quickstart p.70) — `computeDamage` now skips the Nailed It ×2 when the target carries the trait, and says so in the log. Wording taken straight from the book: "Any 'Nailed It' (20) result made against this Mech counts as a normal hit and does not deal 2x damage."

**Advanced Shield Dome** (Mirrorball, p.71) — the printed rule needed a real model, not a flag, so:
- `Unit.shieldActive`, and `absorbWithShield()` in `combat.ts`: the dome burns EP equal to the damage stopped, and the overflow lands.
- `routeShield()` in `scene.ts` applies it to any hit on the Mirrorball *or on anything at its range band*, which is how the book words it ("anything within Close Range of the Mirror Ball").
- Because raising it is a Standard Action, the Mirrorball's NPC activation now spends that action raising the dome instead of firing.
- The unit chip in the play table shows `dome up · N EP`, so the player can see the shield being spent.

I also fixed a bug I only found by playing: `acceptRoll` re-mapped the target from the pre-shield unit, which silently refunded the dome's EP.

Checks: `tsc --noEmit` clean, `vitest run` 26/26 (9 new tests — 2 for the Thresher, 7 for the dome including two scene-level ones, the overflow case, and the ally-at-band case).

**What I actually saw, playing in the browser** (Corpo Lance with the Gopher, then Wreckers):

- Thresher, seed 1011, d20 20 → "Nailed It" — then `Nailed It — Long Barrelled Green Laser deals 4 SP (Heavily Armoured: Nailed It counts as a normal hit).` Its SP went 15 → 11. Before the fix that hit would have been 8.
- Mirrorball: ended my turn, got `spends its action raising the Advanced Shield Dome — 14 Energy rides on it`, chip read `dome up · 14 EP`. Fired and rolled 20 → `deals 8 SP`, followed by `Shield Dome absorbs 8 damage for 8 Energy (6/14) — nothing gets through`. It stayed at 21/21 SP and the chip dropped to 6 EP.
- Across a full 8-round scene I also saw the rest of the loop behave: a push took Heat 0→2 and the Reactor Overload Check rolled 2 against 2 Heat, landing System Overload and destroying "Locomotion System"; Tough Choice cost +2 Pilot Stress each time; a Cascade Failure cost +2 Stress; an NPC critical rolled Miraculous Survival and left my Mech at 1 SP; then a Thresher hit took me to 0 SP, System Destruction fired, and the "Driven off" overlay appeared with Downtime / New scene.
- Console had two errors, both for non-app resources (a 401 and a 404 — the 404 looks like a missing favicon); every app module loaded 200. I did not check the layout at other screen sizes.

**Campaign: no.** What's there is a single action scene — pick a pregen and an encounter, fight it out, get a scrap list on a win, click "Downtime at the crawler" (which just refills SP/EP/Heat/Pilot HP/Stress) and start another scene. Nothing carries over: no scrap bank, no save (a refresh wipes the table), no progression, and none of the quickstart's mission content — no Atychos crawler, no mission chain, no mounting new systems and modules between jobs. If you want a campaign, the smallest useful version is: a persistent crawler sheet (scrap by Tech Level, cargo, mounted systems/modules, Pilot XP) with save/load, plus the quickstart mission as a linked series of scenes where downtime is a spend step rather than a free full heal. Say the word and I'll build that next.

### U06 — 2026-12-03 18:30 UTC
**User:**
Build the campaign layer we talked about: a persistent crawler sheet with a scrap bank by Tech Level, mounted systems and modules, and save/load so a run survives a refresh, with downtime as a spend step instead of a free full heal.

**Assistant reply:**
The campaign layer is built and I played a full run through it in the browser.

![Crawler sheet after a job](shots/crawler-top.png)

**What's new**

- **[src/engine/campaign.ts](src/engine/campaign.ts)** — the run itself: scrap bank by Tech Level (T1–T6), mounted systems/modules, a parts shelf, carried Structure damage, chassis condition, pilot HP/Stress, week counter, upkeep, job history and a crawler log. Every cost comes from the quickstart: repair a chassis for its salvage value at its own Tech Level (p.27), craft at salvage ×2 (p.96), break gear down for its salvage value, upkeep 5 Tech 3 scrap for Crawler #279 (p.30). Spends pay from that Tech Level or higher, lowest first.
- **[src/data/catalogue.ts](src/data/catalogue.ts)** — the book's Systems & Modules tables (pp.84–95) as real data: 30 systems and 17 modules with Tech, slots, salvage, traits and weapon stats, plus the Magpie's mortar. Mounting a Green Laser or a 50 cal now puts that weapon on the field; pulling your Locomotion System is a choice with consequences.
- **[src/ui/Crawler.tsx](src/ui/Crawler.tsx)** — the sheet *is* the downtime step: bank, upkeep, welds, mounted gear with Pull/Scrap, the shelf with Mount, a 47-item workshop with Craft, and Deploy. Deploy is blocked at 0 SP.
- **Persistence** — autosaved to `localStorage` under `salvage-union:crawler:v1`, validated on load and discarded if corrupt.
- **Downtime is no longer a free full heal.** The old `downtime()` in the scene is gone; the aftermath now returns you to the crawler, where Structure is paid for.

**Checks:** `tsc --noEmit` clean, 44 tests pass (27 engine + 17 campaign, covering pay order, craft/mount/slot limits, chassis repair, scene results, save/load and corrupt saves).

**What I actually saw in the browser**

- Signed on as Socrates/Brawler: Week 1, bank at zero across T1–T6, eight mounted items at 13/16 Sys and 3/3 Mod.
- Won Raider Sweep (seed 4242): the aftermath listed `2 scrap · Tech 1` for the Buzzard and `4 scrap · Tech 1` for the Mule. Back at the crawler it was Week 2, T1: 6, Structure 21/25 — damage carried.
- Crafted a .50 Cal Heavy Machine Gun for 4 × T1 (bank to T1: 2), it landed on the shelf, and mounting it took the Brawler to 15/16 Sys.
- "Pay upkeep (5 × T3)" and "Weld 2 SP (1 × T3)" were both disabled with the right prices, because I only had T1 scrap.
- Refreshed the page: bank, mounted list, slot counts, week and log all came back identical.
- Deployed again: the crafted .50 cal appeared in the weapon list at 2 SP / Close, the mech started at 21/25 SP, and "Leave scene" wrote `Week 3 … pulled out early`.
- Loaded a 0 SP save: warning shown, Deploy disabled, `Repair chassis (6 × T3)` took it to 1/25 SP and re-enabled Deploy.

I did not click through every workshop entry or test at other screen sizes. I cleared my test run, so the browser is sitting on the recruit screen — your first sign-on starts the save.

**Three judgement calls worth knowing:** the book restores Structure free over a week in the Mech Bay, so charging 1 scrap per 2 SP is a house rule (labelled as such in the code); Energy and Heat are free on every deploy, and HP/Stress come back with the free "A week in the Medbay"; and wrecks pay half their salvage value flat rather than rolling the Salvaging d20, otherwise most wins would pay nothing. Not built: cargo hauling, minor/major injuries, multiple save slots, and the Atychos mission chain.

### U07 — 2026-12-03 19:07 UTC
**User:**
I do not how the majority of this game is text.

**Assistant reply:**
The whole table is now instruments instead of paragraphs. Engine untouched — all changes are presentation.

**What changed**

- **New `src/ui/Instruments.tsx`** — shared hardware: segmented pip gauges (one pip per SP/HP/Heat/EP/Stress), the scrap bank as six ingot stacks with the count under each, cost tags (`6×T3`), the mount rack, and an SVG d20.
- **Crawler sheet** (`Crawler.tsx` + CSS) — now a Mech Bay: gauges as pips, **Systems/Modules as a slot rack** where each mounted part is a bay block with pips for how many Slots it eats, a dashed "N free" bay, and pull/scrap on the part itself. Parts shelf, downtime and upkeep became **cost cards** with the real price on the button (upkeep, weld, restore-all, medbay, repair chassis), and the chassis-wrecked repair card pulses. Deploy jobs show the enemy roster and SP per card, with the blurb moved to a tooltip. Workshop detail lines are one line each with the full text on hover. Paragraphs explaining repairs/crafting/slots are now one 70%-opacity hint line each.
- **Battle screen** (`Play.tsx`) — a token board: hex tokens on the four range bands, each with a health bar, heat readout, and shield/shutdown flags. **Tap an enemy to target it** (reticle ring), then weapons light up when they can reach; each weapon row has a damage badge, a C/M/L/F reach ladder, heat/EP flags and one FIRE button, replacing the repeated "Fire at X" chips. The die is a faceted d20; when idle it shows `d20` with a five-row outcome table instead of the paragraph. Honestly `statusbar`, log and aftermath modal kept their shape, tightened.

**Checks actually run**

- `npx tsc --noEmit` → exit 0.
- `npx vitest run` → 44 passed (27 engine, 17 campaign); unchanged, since no rule code was touched.
- Cloud browser against the live dev server: recruit screen rendered, signed on, crawler bay rendered with pip gauges and slot pips (screenshot above), deployed Raider Sweep, tapped Buzzard → target readout and FIRE enabled, fired → d20 showed **2, "Failure"**, Push (5/14 Heat, allowed) and Take the roll, heat gauge moved to 3/14, then Leave scene → crawler at Week 2 with "Structure at full strength".

**Not checked:** the narrow (<700 px) layout, the Sheets drawer, actually crafting/mounting from the workshop, and the aftermath modal — those were only exercised earlier in the previous pass, not after this reskin. The preview panel is live on the dev server.

If text density is still too high anywhere, the two heaviest remaining blocks are the workshop part descriptions (hover-only) and the crawler log.

### U08 — 2026-12-03 19:18 UTC
**User:**
need a lot more graphics

**Assistant reply:** _(No text reply — the turn ended with tool calls only. It inspected the catalogue and data files as the first step of the graphics pass.)_

### U09 — 2026-12-03 20:17 UTC
**User:**
are you ready to make this action realtime graphics gaming?

**Assistant reply:** _(No text reply — the turn ended with tool calls only.)_

### U10 — 2026-12-03 20:17 UTC
**User:**
we imported a graphical walker

**Assistant reply:**
No walker file ever arrived in this workspace — there was no `.glb`, `.gltf` or image named walker anywhere in the chat folder — so I drew one. It's an SVG rig with jointed legs, a bobbing frame, a blinking cockpit eye and a swinging arm, animated entirely in CSS so a screen can hold a dozen without timers.

**What's now on screen**

- **The walker** (`src/ui/Walker.tsx`): three silhouettes — heavy biped (Atlas, Brawler, Magpie), light scout (Gopher, Mantis) and quadruped (Jackhammer) — plus a dismounted Pilot figure. Damaged chassis get a limp and sparks. It walks in the Mech Bay, stands on battle tokens, and rides in the recruit cards.
- **Mech Bay**: the walker sits in a scanned, grid-backed bay frame beside the gauges, with a hardpoint strip showing one gear glyph per mounted system and module.
- **Battle board**: a wasteland horizon strip (sun, ruins, dust) above the four range bands, and every unit is now drawn as a walker or pilot instead of a "MECH"/"PILOT" tag. Range ladders and fire buttons unchanged.
- **Crawler header**: a track-and-cabin crawler silhouette sits behind the title, out of the way of the saved pill and New run.
- **Gear glyphs** (`src/ui/Glyphs.tsx`): 20 icons (laser, cannon, mortar, melee, flame, armour, legs, antenna, cargo, repair, hack, scan, reactor, shield, eject, light, scrap, heart, eye, cog), matched to item names by keyword and used on slots, workshop rows, weapons, gauges and the shelf.
- **Scrap bank** ingots are now drawn scrap chunks rather than bars.

**Checks**: `npx tsc --noEmit` clean, `npx vite build` clean, 44/44 engine and campaign tests pass. I looked at the rendered bay, board, header and recruit screens in the browser at this viewport (~1000 CSS px) and fixed what I saw: scenery bleeding through the bands, wrapped gauge labels, a cropped sun, a banner colliding with the header buttons, and "Jackhammer" truncating on its card.

Not checked: the animations in motion (screenshots are stills), the Sheets drawer, craft/mount clicks, the aftermath modal, and widths below ~700 px. The dev server is live on port 3000 and reopened in your preview panel; the browser is left on the recruit screen, so sign on to see the bay.

![Mech Bay walker](shots/gfx-hero.png)
![Battle board](shots/gfx-board3.png)
![Recruit cards](shots/gfx-cards.png)

### U11 — 2026-12-03 21:26 UTC
**User:**
its the other conversation in this project

**Assistant reply:**
That walker lives in the other chat of this project, so I can't reach it from here. Each chat has its own folder under `/workspace/chats/`, and one chat is never allowed to read another's files — uncommitted work in that chat is not in my worktree either. I checked: the only git refs I can see are this chat's branch and the base commit, and the only walker files in my folder are the ones I drew myself (`src/ui/Walker.tsx` plus its screenshots).

To get that graphical walker into this build, one of these has to happen:

1. **Attach the file to this chat** — export/download the image (PNG, SVG, WebP) in the other chat, then drop it in this conversation. Attached files land in this workspace and I'll wire it into the Mech Bay hero, the recruit cards and the battle tokens.
2. **Paste the code** — if the other chat made it an SVG/React component, paste it in and I'll drop it in as `src/ui/…` alongside the existing rig.
3. **Leave it** — this build keeps the CSS/SVG silhouettes I drew (heavy biped, light scout, quadruped), which need no asset files and animate in CSS.

Nothing is changed this turn. The Vite dev server is still up on port 3000 and answering 200, so the preview panel shows the current build with the silhouette walkers; I did not re-run typecheck, build or tests because no files were touched. Tell me which route you want and, if it's 1 or 2, bring the file over.

### U12 — 2026-12-03 22:39 UTC
**User:**
Try pulling the union walker from https://filebin.net/massivewalker77/massive-walker.zip in this chat — that link was used in another conversation, so download it here and wire the walker into the Mech Bay hero, the recruit cards and the battle tokens in place of my silhouettes. If the link has expired, tell me plainly instead of redrawing anything.

**Assistant reply:**
The link worked — filebin served a one-click safety interstitial first, then a 497 KB `massive-walker.zip`. It wasn't an image: it's a three.js project (r186) whose `mechBody()` in `src/mechbay.js` builds the walker from real geometry — hull plates, knee pins, piston rods, a cockpit and a hinged canopy. So I extracted that model rather than reusing a picture, and wired it into the three places you named.

**What's new**
- `src/three/walkerModel.ts` — the walker as geometry, lifted from the zip and made self-contained: three frames (heavy with a shoulder autocannon, light scout with a forearm gun and open canopy, quad with four splayed legs and a nose gun), union/npc livery, and a damaged state with glowing breaches. Panel-plate texture is generated on a canvas.
- `src/three/walkerShot.ts` — one shared off-screen WebGL renderer that renders each walker once at 720 px and caches the PNG data URL per variant/tone/damage, so the page never holds more than one canvas.
- `src/ui/Walker3D.tsx` — the rendered walker, falling back to the old drawn rig until the render lands (or if WebGL is unavailable).
- Replaced the silhouettes in the Mech Bay hero (252 px), the recruit cards (44 px), the sign-on briefing (236 px) and the battle tokens (54 px). The 22 px roster marks in the deploy list still use the drawn rig, since those weren't one of the three spots.
- Added `three@^0.186.0` and `@types/three`; the zip's own source was kept in `vendor/walker-src/` as provenance and is not bundled.

**Checks:** `npx tsc --noEmit` exit 0, `npx vite build` exit 0 (bundle is now 767 kB with Vite's chunk-size warning), `npx vitest run` 44/44. In the browser I saw the recruit cards, the briefing figure, the Mech Bay hero and the deployed battle tokens all showing the 3D walker — screenshots: ![Mech Bay](shots/3d-bay.png) ![tokens](shots/3d-tokens.png) ![cards](shots/3d-setup.png).

**Not verified:** I only ever saw the heavy frame in union and npc livery on screen — the light and quad frames and the damaged render compile and share the same builder, but I did not look at them. The walkers are static rendered stills now, so the CSS gait and eye/beacon animation no longer apply to them (the Pilots and roster marks still animate). Sheets drawer, craft/mount and narrow widths were not exercised. The dev server is still up on port 3000 and the preview panel is showing it.

### U13 — 2026-12-03 22:48 UTC
**User:**
i said i wanted full video looking agmeplay. this is still words. fuck no. think harder
at least fmv made w code bgs

**Assistant reply:**
Stopped drawing pictures of a game and put a running 3D world in it. Three live scenes, all built from your filebin three.js project (walker model, hangar interior, wasteland textures) — nothing pre-rendered, nothing still.

**The battlefield is now the play screen.** Your Mech holds the near ground, the opposition spreads across Close/Medium/Long/Far, dust drifts, the camera dollies and leans toward your target. Click a hull in the field to target it — a rust ring snaps under it — then Fire, and a muzzle flash, tracer and spark burst land on the hull. The dice panel still withholds the result until you Push or Take the roll; I took a real shot and got a 20 "Nailed it" with +3 Heat and the log line.

![Battlefield](shots/live-target.png)

**The Mech Bay is the hangar itself** behind the crawler sheet — stalls, gantry, workbench, the pilot at the bench, your frame standing in the aisle, camera drifting around the stall.

![Mech Bay](shots/live-bay-final2.png)

**Sign-on runs the crossing behind the roster** — sun haze, mesas, dusty air, frames moving past.

![Sign-on](shots/live-title2.png)

What's under it: `src/world/wasteland.ts` (shared sky/sun/mesas/dust rig), `battle.ts` (units, band lines, target ring, contact shadows, muzzle/tracer/spark effects, pick-raycasting, wreck sag), `bay.ts`, `title.ts`, and `src/ui/World.tsx` hosting one canvas per screen with resize, disposal and state sync. Your zip's scene modules were copied to `src/world/legacy/` and are imported directly (so `allowJs` is on). Film treatment over the board — vignette, grain, gate weave — is CSS.

Checks: `npx tsc --noEmit` clean, `npx vitest run` 44/44, `npx vite build` clean (838 kB bundle). I looked at all three screens in the browser at ~1000 px and watched a full fire resolve.

Not verified: I fired and confirmed the roll, heat, log and target ring, but screenshots landed after the ~160 ms tracer had burned out, so the flash/sparks are code-verified, not eyeballed. Also only the Raider Sweep board was exercised; Long/Far bands were empty in it. The dev server is up in the right panel (port 3000) — advance/fall back a band to see the camera track your Mech, and reload to stay on your saved campaign.

### U14 — 2026-12-03 23:15 UTC
**User:**
we need fmv block with all the text as OVERLAY UI not solid bg. that makes no sense. no turn based. all rolls should occur wihtout pausing loop

**Assistant reply:**
The whole play screen is the video now, and the fight never stops for a die roll.

**Full-bleed stage, text as overlay only.** The battlefield canvas fills the viewport; every piece of UI floats on it — a live tag and target chip top-left, opposition list with SP bars down the side, a rolling feed on the right, a transparent weapon rail across the bottom, and a roll card that pops and fades. No panels, no board box, no solid background behind the action. Nothing you read is separate from the scene.

**No turns.** A 100 ms clock drives the scene: heat vents and Energy recharges continuously, the opposition acts on its own 2.4 s cadence (it closes range, raises its Shield Dome, fires), and your weapons recycle on individual cooldowns (hotter guns cycle slower, shown as a charge line under each). Advance/Fall back have their own cooldown so movement is throttle, not a step. When a target dies the next live one is auto-selected so fire never stalls.

**Rolls resolve inside the loop.** Firing returns the whole result before the next tick — die, damage, crit, consequences — and throws it into the roll card and the feed. Push is no longer a prompt that freezes the table: it's a **Push armed** toggle in the header, and while it's on every shot rerolls at +2 Heat with a Reactor Overload Check. The only thing that ever stops the scene is the aftermath card.

![Live fight](shots/stage2.png)

![Long-range target](shots/stage-final3.png)

Verified in the browser: deployed Wreckers, watched the Mirrorball and a dismounted Wastelander fire on their own timers and chunk my Structure while heat climbed and vented, landed a 20 "Nailed It" for 12 SP with the target ring and tracer on the hull, and ran a board to the "Field cleared" aftermath with scrap listed over the frozen scene. `npx tsc --noEmit` clean, `npx vitest run` 44/44 (the turn-based rules atoms and their tests are untouched — the real-time layer calls them with the turn flags cleared), `npx vite build` clean.

Caveats: the aftermath check came from a board where one enemy was already wrecked, so it cleared after three of my shots rather than a full grind. The roll card, feed and target ring I saw; the muzzle flash itself still happens inside ~160 ms so it's never in a screenshot. The scene is fixed over the app chrome, so the site footer is hidden mid-fight — the rail carries "Powered by Salvage · OGL 1.0b" instead. Dev server is live in the right panel; deploy a job and try leaving it idle — the opposition will keep shooting.

### U15 — 2026-12-03 23:27 UTC
**User:**
Review the real-time gameplay change with fresh eyes: the new realtime adapter, the interval loop in Play, and the stage HUD. Simplify where you can, remove dead code and unused CSS left from the turn-based screen, and cut anything that is not needed.

**Assistant reply:**
Reviewed the real-time layer and cut it back. All checks pass and the three screens still render.

**`src/engine/realtime.ts` (now 89 lines)** — one pass per shot. `fireNow` no longer tracks a "first roll" separately: it lets `beginAttack` roll, applies `pushRoll` if armed, reads the pending roll once, and resolves. `npcVolley` stops re-deriving the target id (the engine's `VolleyShot` already carries `from`/`to`) and just stamps `by: 'npc'`. `vent`, `moveNow` and the `Shot` type are unchanged.

**`src/ui/Play.tsx`** — one effect state instead of two. `shot` and `flash` were always set together from the same `Shot`, so they're now a single `fx: Shot & {n}`, which feeds both the 3D tracer and the roll card (and gives `World` a stable object, so the muzzle effect doesn't re-fire on unrelated re-renders). Renamed `live_` → `engaged`, hoisted the timing constants, typed `BAND_LABEL` against `Shot['band']`, collapsed `unitsAt(...).length` into `bandCount`, and dropped the optional chaining on a non-optional `playerId`.

**Dead code deleted**
- `Die` — the SVG d20 from the old pause-and-decide screen; nothing rendered it.
- `WasteBackdrop` — the static horizon strip the 3D world replaced; `Scenery.tsx` is now just `CrawlerArt` (85 → 41 lines).
- **1,377 lines of CSS** for things that no longer exist: the old board and range-band columns, tokens, dice panel and roll table, status bar and badges, table log, `.play`/`.panel` overrides, board HUD chips, and the dead keyframes (`gate-weave`, `grain-shift`). `styles.css` went from 3,376 to 1,999 lines (48.1 kB → 34.8 kB unpacked).

**One regression caught and fixed:** the first pass removed `.gauges`, which the crawler sheet also uses — the Mech Bay readout stretched to full width and clipped "Stress". Restored it as a two-column grid and re-checked the sheet. A detector now reports zero CSS classes that don't appear in the source.

**Kept on purpose:** `endTurn`, `pushRoll`, `acceptRoll` and `npcActivation` in `scene.ts` — that's the rules surface the real-time adapter drives, and the engine tests exercise it (44/44 pass).

Verified: `npx tsc --noEmit` clean, `npx vitest run` 44/44, `npx vite build` clean, and in the browser the crawler sheet (gauges intact), a Wreckers deployment (HUD, target ring, feed all unchanged), and the sign-on screen all render. One screenshot came back blank straight after a reload — that was a paint artifact, not the app: the DOM, stylesheet and body background were all present on the next frame.

### U16 — 2026-12-03 23:34 UTC
**User:**
Add unit tests for the realtime adapter: fireNow with and without Push armed, the heat and Energy gates, that no pending roll is left behind, vent capping heat/EP, and npcVolley returning a shot. Keep them pure like the existing engine tests.

**Assistant reply:**
Added `src/engine/realtime.test.ts` — 19 pure tests in the same style as `engine.test.ts` (no React, no clock, seeded scenes built from the real pregens and encounters).

**`fireNow`**
- Resolves in one pass: a shot is returned with the correct `from`/`to`/weapon, its roll is 1–20, its band matches `rollBand`, and the seed advances.
- Leaves no pending roll behind — including when handed a scene that already held one from `beginAttack`.
- Fires even when the turn flags say the Union has acted (that's the whole point of the adapter).
- Push off: charges exactly the weapon's Heat.
- Push armed: costs exactly 2 more Heat than the same shot unarmed, logs the "Pushed → d20" line, and the reported roll is the *pushed* die, not the first.
- Heat gate: a weapon whose Heat would pass the cap returns no shot, no pending roll, an unchanged seed, unchanged Heat and an untouched target, and logs "past its cap".
- Energy gate: a weapon the Mech cannot power returns no shot, an unchanged seed and no Energy spent, and logs "Not enough Energy".
- Outside a live scene it returns the state object untouched.

**`vent`**
- Bleeds Heat at rate (4 → 2.7 for one second).
- Clamps at zero Heat over any length of time.
- Tops Energy up and stops at max.
- Returns the identical object when there's nothing to vent (so no wasted render).
- Does nothing once the scene is in aftermath.

**`npcVolley`**
- Returns a real shot: `by: 'npc'`, from the acting NPC, to the player, band matching the roll, with a `roll` line added to the log.
- Doesn't hand the table to the opposition: the returned `turn` is unchanged. That needed a one-line fix in `realtime.ts` — it was leaking the borrowed `turn: 'npc'` into the returned state.
- Reports no shot when the activation is only a manoeuvre (that test tolerates either branch, since a dome-raising foe legitimately fires nothing).
- Does nothing outside a live scene.

**Bonus** (`moveNow`, since it's in the same file): moves a band despite a spent move flag, and holds at Far Range. That one exposed a small wrinkle — `moveNow` was returning a fresh wrapper object even when no band changed, defeating the HUD's identity guard. It now returns the original state when the Mech is already at the end of the ladder.

Checks: `npx vitest run` 63/63 across 3 files, `npx tsc --noEmit` clean. I did not rebuild or re-open the browser, since nothing outside the engine changed.

### U17 — 2026-12-04 00:08 UTC
**User:**
Add tests for the untested half of real-time mode: pull the weapon cooldown gating and the auto-retarget-on-kill logic out of Play into pure helpers and cover them, keeping the same pure, seeded style as the engine tests.

**Assistant reply:**
Extracted the two untested pieces of the live loop into a pure module and covered them, so the HUD no longer holds rules of its own.

**New: `src/engine/pacing.ts`** — clockless, engine-style helpers, each handed the instant it should reason about:
- `cooldownFor(heat)` — the recycle time (950 ms + 180 ms per point of Heat).
- `cooldownLeft(readyAt, now)` / `rearm(weapon, now)` — countdown clamped at zero, and the ready time a shot sets.
- `weaponCharge(weapon, readyAt, now)` — the 0–100 charge bar, full when ready.
- `canFire(weapon, me, target, readyAt, now)` — recycled, a live (not wrecked) target, and in range; this is the whole trigger gate the HUD used to spell out inline.
- `retarget(units, targetId)` — the crosshair: the same foe while it stands, otherwise the first live NPC, otherwise nothing.

**`src/ui/Play.tsx`** — now calls those instead of holding `cooldownFor` and the retarget effect's hand-rolled loop: the fire handler gates on `canFire`, arms the weapon with `rearm`, the rail renders `canFire` + `weaponCharge`, and the effect is `const next = retarget(state.units, target); if (next !== target) setTarget(next)`. `canReach` is no longer imported there.

**New: `src/engine/pacing.test.ts`** — 15 seeded tests in the existing style (real pregens, real encounter, no fake timers):
- Cooldown maths: 950/1130/1670 by Heat, countdown never negative, `rearm` reads the printed Heat, charge 0 → 50 → 100 across the window, no overflow past empty.
- `canFire`: allowed at a live foe in range; refused mid-recycle right up to the millisecond before ready; refused with no target or a wreck; refused out of range and allowed one band closer.
- `retarget`: keeps a chosen foe that isn't first in the list, hands over when it is wrecked, skips an inoperable foe too, picks from a standing start, clears when only the Union Mech stands, and follows a real kill — a Nailed It on a foe left with 1 SP resolves at scene level, and the crosshair lands on the escort.

Checks: `npx vitest run` 78/78 across 4 files, `npx tsc --noEmit` clean, `npx vite build` clean. I also played the stage once in the browser: firing cold shows the weapon greyed at ~0 % charge and refuses a second click 150 ms later, then returns to ready at ~1.5 s (the laser's 1,490 ms); a killing Tough Choice dropped the Buzzard and moved the crosshair to “Leaky” Mule B on its own.

![Stage](shots/pacing-stage.png)

### U18 — 2026-12-04 01:24 UTC
**User:**
Using the whole conversation as context, think up the most valuable follow-ups for this VTT now that real-time play and its engine tests are in place — including ideas nobody has raised yet, not just restating what was discussed — each with why it is worth doing, ranked by value, and don't start on any of them.

**Assistant reply:**
I re-read the real-time layer, the scene atoms and the campaign fold to ground these. Nothing below is built — no files changed.

## Tier 1 — the real-time layer's own failure modes

**1. Shutdown is a one-way door (highest value).**
`scene.ts` sets `shutdown: true` on Reactor Overheat and nothing in `src/` ever clears it again — the only way out of a real rules state is the phrase "for the rest of this turn and the next", and real time has neither. Worse, `fireNow` never checks `shutdown`, so an overheated pilot becomes permanently immobile but still fully armed (`moveBand` blocks movement; `beginAttack` doesn't). And because `checkHeatTriggers` re-rolls on every shot taken at the cap, this is not a corner case — sustained fire in a venting loop drifts into it. *Why:* it's the one breakage that removing turns uniquely introduces, it silently voids a core rules table, and it's small: a reboot deadline computed in the adapter plus a gate in `canFire`/`fireNow`, with the same pure seeded tests.

**2. A refresh is a free escape, and the fight leaves no trace.**
The scene lives only in React state, so reloading mid-fight drops you back to the crawler *before* `applyScene` runs — no week spent, no structure damage, no gear loss, no `scenes` entry. Your "Leave" button, by contrast, does grade you. And the combat log is `state.log.slice(-10)`, destroyed with the scene, so an interesting fight can't be reviewed, quoted or diagnosed afterwards. *Why:* two cheap fixes (save the live scene beside the campaign with a "resume the fight" card; append the scene log to the campaign as an after-action entry) close an exploit and give the campaign layer memory it currently lacks.

**3. Deterministic fight recorder → replay, balance harness and test fixture.**
The engine is seeded and every real-time action is one of a handful of pure calls (`fireNow`, `moveNow`, `npcVolley`, `vent`), so a fight is fully described by `{timeMs, kind, payload}` beside a seed. Record it, then replay through the adapters at 8× with no wall clock. *Why:* this is the missing complement to the 78 unit tests — those prove each atom in isolation, but nothing proves a *fight* stays winnable, or that a balance tweak didn't turn the opener into a coin flip. It also gives you an after-action replay (very much the FMV pitch) and reproducible bug reports.

## Tier 2 — make the fight more than a DPS race

**4. Two rules branches are wired but dead, and NPCs have no personalities.**
`extraAction` is granted by Reactor Overdrive and read by nothing, so the 1-in-20 reward for Pushing does literally nothing — pushing is now pure risk. `aggression` exists on `Unit` and is never assigned or consulted, so every NPC closes and fires identically. *Why:* one is a hole in the risk/reward loop the Push toggle is built around (in real time the reward should be an instant rearm or a free Push); the other is a free hook for the behaviour variety the fight conspicuously lacks.

**5. Telegraph the opposition.**
Each NPC currently fires on its own 4.8 s cadence with no warning — the roll card is the first you know of it. In a game with no turns, readability *is* the combat system: a wind-up tell on the attacker (rig lean, aim glint, countdown ring on the foe card) before the shot resolves converts "damage happens to me" into "I saw it coming and chose to eat it". *Why:* biggest perceived-skill gain per line of code, and it makes `battle.ts` earn its keep.

**6. Give the encounter an objective other than "kill everything".**
All three rosters in `ENCOUNTERS` are kill-them-all with two units each and no pay scaling. The scene state already has everything needed for survive-until, break-the-dome, reach-Far-and-disengage, or hold-the-wreck, and `applyScene` already grades early withdrawal. *Why:* without an objective the real-time layer can only ever be a damage race, however well tuned.

## Tier 3 — legibility, accessibility, presentation

**7. A start gate, and a pause that isn't a turn.**
Deploy drops you into a live clock with the first incoming shot ~2.4 s away, before you've read your own weapon rail. A "brace" briefing overlay that starts the clock when dismissed, plus a slow-time/pause control (rules-neutral, framed as accessibility rather than a tactical freeze), fixes the worst first-minute experience. Related: `styles.css` honours `prefers-reduced-motion` for the CSS walker, but the three.js battlefield has no reduced-motion path.

**8. Sound, generated in code.**
There is no audio anywhere in the project. WebAudio-synthesised shot, impact, heat alarm and reactor-overload klaxon need no licensed assets (which matters under the OGL constraint) and add more perceived production value than another hundred lines of CSS. The absence is felt most in the overload moment, which is currently a log line.

**9. Make Pilot HP real.**
`state.pilot.hp` never changes during a fight — only a Catastrophic critical sets it to 0 — so the gauge in the rail is decorative and the Critical Injury and Stress tables are half-wired. A pilot-scale threat (an NPC that targets a downed/ejected pilot, or an emergency-disembark action) is what makes those tables and the campaign's Medbay week matter.

## Tier 4 — housekeeping with real payoff

**10. Save export/import, plus a contract generator.** One save key, one browser, one JSON blob: a storage clear destroys a campaign with no recovery. Add a copy-out/copy-in of `STORAGE_KEY` (or a downloaded file). Separately, a crawler-side contract generator that picks a risk tier, composes a roster in the existing `ENCOUNTERS` shape and prices the reward would do more for replayability than a fourth hand-written encounter.

**11. Check the HUD below ~1000 px wide.** The stage is `position: fixed` with an opposition column and a bottom rail; that layout was built and viewed at desktop width, and nothing suggests it degrades gracefully on a tablet — which is the plausible second device for a table game. (Stated as unverified: I haven't looked.)

**If you take one:** #1, because it's a silent rules lockout that only real-time could produce, it's small, and it fits the seeded-test pattern the engine already has. #2 and #3 are the natural follow-ons.

Two caveats on the above: everything here comes from reading `scene.ts`, `realtime.ts`, `pacing.ts`, `Play.tsx`, `campaign.ts` and `npcs.ts` — I ran no fights and changed nothing. And #4's `extraAction` finding is grep-confirmed, not inferred: it is written in exactly one place and read in none.

### U19 — 2026-12-04 02:40 UTC
**User:**
these aree seems reasonable. lets do them

**Assistant reply:**
All 11 landed. Screenshots from the live run:

![Live stage with incoming-fire telegraph](shots/stage-live.png)

**What's in**

1. **Shutdown lockout** — `REBOOT_SECONDS` (3.2 s) starts on every reactor overheat/crit shutdown; `reboot()` in `realtime.ts` counts it down and wakes the Mech. `canFire`/`fireNow`/`moveNow` all refuse while shut down, and the HUD shows "REACTOR DOWN · 2.1s".
2. **Reload no longer a free escape** — the live scene is saved beside the crawler (`saveScene`/`loadScene`) and resumes mid-fight on reload; the engine log is capped at 60 lines with monotonic ids so saves can't grow unbounded.
3. **Fight recorder/replay** — `recorder.ts` records seed + actions + real gaps; replay re-vents and re-rolls to an identical digest. The aftermath modal has "Save fight log", downloading the recording.
4. **Dead fields wired** — an Overdrive `extraAction` now lets the next shot skip its recycle and is spent by firing; NPC `aggression` makes crews push a missed shot for +2 Heat (capped crews don't).
5. **Telegraphed volleys** — `threatFor()` announces the next actor and intent ("FLAMETHROWER · LINING UP A SHOT") 1.2 s before it resolves.
6. **Non-kill-all objectives** — targets and hold-out contracts: Raider Sweep clears the field, Corpo Lance breaks the Gladiator, Wreckers holds for 6 activations. HUD chip, briefing and aftermath all read the objective.
7. **Start gate, pause, reduced motion** — deployment opens a mission briefing with "Roll out"; Pause stops the clock (overlay + LIVE/PAUSED tag); `prefers-reduced-motion` kills HUD pulses and battlefield shot effects.
8. **Generated audio** — `sound.ts` synthesises shots, impacts, incoming fire, reactor alarm and reboot chimes; Sound on/off in the HUD.
9. **Real Pilot HP** — escape gear gets the Pilot clear at their HP; without it they roll Critical Injury and come home at 0, which also grounds the Mech until a Medbay week. Pilot at 0 ends the fight.
10. **Save files + contracts** — Export/Import a run as JSON; each week has a seeded contract (patron, brief, encounter, objective, scrap bonus paid on completion).
11. **Narrow-viewport HUD** — ≤720 px puts opposition in a strip under the header, rail full-width below, feed off.

**Along the way** I also fixed the tick loop: it restarted on every parent render and advanced a fixed 100 ms, so pacing depended on render cadence and throttled tabs slowed fights down. It's now render-stable and advances by measured elapsed time (clamped).

**Checks:** `tsc --noEmit` clean, 125 tests in 7 files pass (new coverage for lockout, overdrive, telegraphs, objectives, pilot injury, aggression, log cap, replay, contracts, save/scene round-trips), `vite build` clean, dev server on :3000. In the browser I drove: briefing → Roll out → two incoming volleys with telegraph → Mech wrecked → aftermath → reload resumed the same fight → fresh run → contract card → live stage. Narrow layout was measured at 390 px (targets 128–184, rail 590–836, no horizontal overflow); the screenshot tool renders at 1280 px, so I did not see the mobile layout itself. Audio plays without console errors but I could not hear it, and the contract payout is unit-tested rather than exercised end to end in the browser.

### U20 — 2026-12-04 05:20 UTC
**User:**
Finish the fight-log loop: let me load a saved recording and replay it in the app, not just download it. Then give the whole batch a fresh-eyes pass to cut anything that is not carrying its weight.

**Assistant reply:**
**Fight logs now play back in the app.** Recordings embed the scene they opened with, so a file is self-contained, and the crawler has a **Replay log** button beside Import/Export. Picking a `.json` log opens a replay stage that walks the recorded events on their original clock (1× or 2×), with the live battlefield, gauges, foe SP bars, progress timeline, feed and roll cards, a briefing card before the first beat, and an outcome card at the end. Replays never touch the campaign or the resumable-scene save.

Engine side, `playback()` is a pure walk that returns a frame per event with the shot that resolved (`src/engine/recorder.ts`); `start` is stored in the file and validated on load so junk or an older scene-less log gets a polite error instead of a crash. The render is `src/ui/Replay.tsx`; wiring is in `App.tsx` and `Crawler.tsx`.

**Fresh-eyes cuts:**
- Dropped the test-only `digest()` helper and the `replay()` wrapper that duplicated `playback()`; the recorder tests now compare full scene states, which is a stronger assertion.
- Deleted unused exports: `SHUTDOWN_SECONDS`, `rebooting()`, `enemies()`, `clearScene()`.
- Moved the duplicate roll-band label table into `Instruments.tsx` and shared it between the live stage and the replay instead of defining it twice.
- Let `.crawler-actions` wrap, since the header gained a fourth button.
- Left the older engine atoms that the export scan flagged (`canPush`, `atHeatCap`, `checkStressCap`, …) alone: they predate this batch and form the rules library's surface.

**Checks:** `tsc --noEmit` clean, `vitest run` 125/125 across 7 files, `vite build` clean (only the existing chunk-size warning), dev server on port 3000 answers 200 and transforms the new module. The right-side preview is open. I did not click the file picker → replay path in a browser, so the UI flow itself is unverified by eye; the playback logic and file parsing are what the tests cover.

### U21 — 2026-12-06 03:55 UTC
**User:**
howse this looking?

**Assistant reply:**
The workspace had been archived since the last session, so I reinstalled dependencies and restarted the dev server (port 3000, `PREVIEW_HOST` set, serving the class-wrapped routes fine, no errors in the Vite log). Then I walked the app by eye.

**Sign-on gate** — six pregens read cleanly, the selected Mech gets a clear orange border, and the Sign on button is the obvious next move.

![Sign-on gate](shots/check-crawler.png)

**Crawler** — the fourth action ("New run") sits fine in the wrapped row, the Mech Bay thumbnail renders, systems/modules read as a scannable grid, and the scrap bank + downtime column stay balanced. Nothing is colliding or overflowing at 1280 px.

![Crawler](shots/check-stage.png)

**Briefing and live stage** — the job briefing dims the scene behind it, and once you roll out you get the full-bleed wasteland with every readout as overlay: LIVE chip, objective, target, foe SP rows with range bands, feed, player gauges, weapon buttons, ADVANCE/FALL BACK, and the "Powered by Salvage · OGL 1.0b" footer.

![Live stage](shots/check-live.png)

Nothing looked broken or misaligned in those four views. What I did **not** exercise: actually finishing a fight, hitting "Save fight log", and loading that JSON back through the crawler's "Replay log" picker — so the replay stage is still unverified in a browser (it's unit-tested, and the typecheck/build are green). Say the word and I'll play one fight through to the debris screen, save the log, and load it back to confirm the whole loop end to end.

### U22 — 2026-12-10 21:34 UTC
**User:**
Play a fight through to the debris screen, save the fight log, then load that JSON back through the crawler's Replay log picker and watch the replay through. Fix whatever breaks, then commit the batch as a checkpoint. We also need several missions and goals and really open world cpaabilities with serveral npcs.

**Assistant reply:**
The fight-log path works: I finished a fight, saved the log, loaded it back through "Replay log" and played it to the "Job done" card. No errors, and the replay showed the same outcome and scrap. I made no fix to that path.

I added the open-world layer:
- **Job board:** 4 seeded missions each week. Each has a site, a patron, a goal and its own pay. Duplicate titles are filtered.
- **6 sites and 10 named NPCs** in `src/data/world.ts`.
- **Standing:** a won job moves its patron up one point, a loss moves them down one. Standing changes the pay by one scrap at the ends, and changes what the NPC says.
- **Job flow:** the taken mission rides in the scene, and the crawler settles it and posts a new board on return.

Checks: `tsc` clean, 134 tests pass, `vite build` passes. In the browser I took a mission, won it, and saw Overseer Vick change to Friendly with a new line and a new crawler-log entry.

![Crawler with the job board, sites and faces](shots/check-world-2.png)

Committed as `c8f9c73`. I did not retest audio.

### U23 — 2026-12-10 21:51 UTC
**User:**
Give the new job board, sites and standing code a fresh-eyes review: simplify it, remove any cases that are not needed, and cut anything that is not carrying its weight before this goes further.

**Assistant reply:**
I reviewed the new code and cut the parts that were not needed:

- **Deleted `contracts.ts` and its test.** The old one-job-a-week generator was fully replaced by the board. `seedFor` now lives in `campaign.ts`.
- **Board is one source of truth.** It picks four different sites and four different encounters, so no two cards repeat a goal. The crawler itself no longer posts a job against itself.
- **Added a fourth encounter, "Toll Road",** so a four-card board can stay distinct.
- **Removed fields that nothing used:** `Mission.brief`, `Mission.week`, `Mission.objective` (derived from the encounter), `WorldNpc.faction` and `WorldNpc.blurb`. That removed the hover-only tooltip and the generic brief paragraph on the cards.
- **Simplified the generator:** one seeded shuffle instead of site fallback loops, title de-duplication and a separate index helper.
- **Simplified `spokenLine`:** it takes the NPC object, so it has no lookup and no empty-string case.
- **Dropped the "unknown NPC" test** for that case, and the CSS for the removed brief paragraph.

Checks: `tsc` clean, 129 tests pass, `vite build` passes. In the browser I started a fresh run and saw four cards with four different goals, four sites and the ten faces, with no console errors.

One limit: a board already saved in a browser keeps its old offers until the next week. I did not commit this cleanup.

### U24 — 2026-12-10 22:11 UTC
**User:**
we need a better interface then all on one page. we need it modular wiht popups instead of one page like this.

**Assistant reply:**
The crawler is now a short hub with popups. I removed the long one-page layout.

- The hub shows the pilot, Structure, Pilot HP, Stress, scrap, upkeep, job count and deploy status.
- Six module tiles open popups: Job board, Mech bay, Downtime, Workshop, Sites and faces, Crawler log.
- Import, Replay log, Export and New run moved into a "Files" popup.
- Each popup closes with its button, the backdrop, or Escape. The page behind cannot scroll while it is open.
- The code is split into files under `src/ui/crawler/` (one file per module plus the dialog shell).
- I deleted the old two-column bay/side layout CSS, which nothing used now.

Checks: `tsc` clean, 129 tests pass, `vite build` passes. I opened every popup in the browser and saw content in each; taking a job from the Job board popup starts the live scene; leaving the scene returns to the hub. On a 390 px wide screen there is no sideways scroll.

![Crawler hub](shots/hub-2.png)

![Job board popup](shots/dialog-board.png)

The change is not committed.

### U25 — 2026-12-10 22:22 UTC
**User:**
what about having the cralwer moving and the camera following in three js for the bg rather then parked? i think that would look good for all views with a slow orbit

**Assistant reply:**
The crawler now runs live in three.js at the top of the hub. The ground slides under the tracks, the wheels turn, and the camera follows it in a slow orbit.

- New scene in `src/world/crawler.ts`, built from simple shapes: hull, cabin, cargo, mast, tracks and headlamps.
- It replaces the parked SVG art. I deleted that component and its CSS.
- It sits as a 260 px band above the stats, so the panels stay readable. Popups open over it with the blurred backdrop.
- If the OS asks for less motion, the shot holds still.
- The band is 180 px tall on a phone, with no sideways scroll.

Checks: `tsc` clean, 129 tests pass, `vite build` passes. I took two screenshots three seconds apart and saw a different camera angle and wheel position, so the scene is moving. I did not measure frame rate.

![Crawler rolling in the hub](shots/hero-a.png)

The change is not committed.

### U26 — 2026-12-10 22:40 UTC
**User:**
i want full video bg with the ui overlaid only. not another panel. all one screen everywehre.

**Assistant reply:** _(No text reply — the turn ended with tool calls only. The user sent U27 before a reply; the result was reported in the reply to U28.)_

### U27 — 2026-12-10 22:42 UTC
**User:**
you erased my walker. no.

**Assistant reply:** _(No text reply — the turn ended with tool calls only.)_

### U28 — 2026-12-10 22:44 UTC
**User:**
there are walkers, mecham, and union crawwlers, yes? pull from repo first then consider it.

**Assistant reply:**
I used the models already in the repo. The hub now shows the real Union Crawler from `src/world/legacy/crawler.js`, and the pilot's Atlas Mech from `buildWalker` stands beside it. The Mech Bay popup still shows its own mech bay scene.

What I changed:

- **Crawler background:** the box crawler is gone. The scene uses the repo's crawler model (hull, legs, masts, bays, ramp), merged by material so it costs about 90 draw calls instead of 700.
- **Load time:** the legacy texture set took about 18 s to paint and made the whole screen freeze. I replaced it with small painted textures (128 px panel, ground and sign), so the model builds in about 0.2 s.
- **The walker:** your Mech stands on the ground to the right of the crawler, so it is visible in the hub again.
- **One screen:** the hub hides the page header, fills the window, puts the licence strip at the bottom, and does not scroll at 1440×900 or 390×844.
- **Popups:** they open over the hub, and the licence strip hides while a popup is open.

What I checked: `tsc` clean, 129 tests pass, `vite build` passes. I reloaded the hub and took screenshots at desktop and 390 px: the crawler, the Mech, the dock, the vitals and the licence strip all fit without overlap or sideways scroll. The Mech Bay popup opens and closes on mobile.

What I could not check: frame rate. This VM has no graphics card and renders WebGL in software, so the hub runs at about 2 fps here. I did not see it run on a real GPU, so please tell me if it feels slow on your machine.

The deck town is left off: it takes seconds to build and is barely visible at this distance.

### U29 — 2026-12-10 23:24 UTC
**User:**
we need a gap list for overall game

**Assistant reply:**
I wrote the gap list to [GAPS.md](GAPS.md). It covers the rules, the campaign, the table and the content, with P0/P1/P2 priorities.

The biggest holes:

1. **Pilot Abilities do nothing.** The pregens list them, but no scene can trigger one.
2. **Modules and Systems do nothing in a fight.** Hacking, scanning, repair, shields and targeters are text only.
3. **Weapon traits are cosmetic.** Area effect, Guided, Jamming, Pinning and the rest are cosmetic.
4. **The Stress table is unused.** Stress rises, but Frozen, Fumble and Flight never happen.
5. **Injuries do not persist.** Minor and Major Injury results are logged and then dropped.
6. **No advancement.** The Pilot and Mech never improve; only gear bought with scrap changes.
7. **No crawler sheet.** Crawler #279 has no Tech Level, systems, cargo or crew.
8. **Single player only.** There are no GM tools and no second seat, so it is a solo play aid, not a VTT yet.

The list also notes thinner areas: no travel or world map, one-shot missions, no custom Pilot or Mech, no cover or terrain, and no keyboard-only play.

I did not change any game code for this.

### U30 — 2026-12-10 23:29 UTC
**User:**
lets fix these

**Assistant reply:**
I fixed the P0 rules gaps and the basic campaign gaps. [GAPS.md](GAPS.md) now shows what is done and what is still open.

What changed:

- **Pilot Abilities work in a fight.** Each one costs AP, has an effect, and is once per scene. AP comes back slowly. The rail has an AP gauge and an ability row.
- **Mounted gear works in a fight.** Repair, shield, scan, hack, targeter, chaff, evasion, flare, damage boost, Stress relief and self-destruct.
- **Weapon traits now change a shot.** Guided, Area Effect, Overheat, Jamming, Unwieldy, Targeter, Deadly, Anti-Organic, Vulnerable, Snipe, auto-hit, chaff and evasion.
- **The Stress table runs.** A Stress Check can freeze the Pilot, force a fall back, cost AP or grant an extra action.
- **Injuries persist.** Minor and Major Injuries cut Stress Cap or Max HP and cost Medbay weeks.
- **The crawler has a sheet.** Tech Level, crew, XP and Pilot AP are in Downtime. You can raise the Tech Level with scrap, and the workshop only builds gear at or below that level.
- **Advancement exists.** Every 6 XP gives +1 Pilot AP.

What I checked: `tsc` clean, 140 tests pass (11 new for abilities, gear, traits and Stress), and `vite build` passes. In the browser I deployed a job, rolled out, used "Let's Make a Deal": AP went from 10 to 8, the feed showed the result, and the button locked. I saw the crawler sheet in Downtime and the new ability row in the rail.

Still open, in order: pilot actions on foot, cover and terrain, travel and mission chains, custom Pilot and Mech creation, multiplayer and GM tools, then accessibility and performance.

### U31 — 2026-12-10 23:46 UTC
**User:**
Add pilot actions on foot (move, hide, hack, repair) so the last P0 rules gap is closed, and show them in the play rail.

**Assistant reply:**
Pilot actions on foot are in. The last P0 rules gap is closed.

What changed:

- **Dismount / Remount.** The Pilot leaves the cockpit and can climb back in.
- **Move, Hide, Hack, Repair** in the play rail, each with an AP cost: Move 1, Hide 1, Hack 2, Repair 2.
- **The opposition now shoots at the Pilot.** On foot, damage comes off Pilot HP, not Mech SP. The Mech sits parked and cannot fire.
- **Hide** makes the next shot at the Pilot miss.
- **Hack** breaks a System or Module on a foe within Medium Range.
- **Repair** restores 3 SP, but only when the Pilot is at the Mech's range band.
- The HUD shows an `ON FOOT` chip and a `HIDDEN` chip.

What I checked: `tsc` clean, 147 tests pass (7 new for foot actions), `vite build` passes. In the browser I dismounted in a live fight: the rail showed Move, Hide, Hack, Repair and Remount, both weapons were disabled, and the feed showed a hit on the Pilot at 8/10 HP plus a cover miss after Hide.

[GAPS.md](GAPS.md) is updated. The next gaps are cover and terrain, travel and mission chains, custom Pilot and Mech, and multiplayer.

One note: the saved run was at 0 SP after its last fight, so I set its Structure back to 30 in this browser's save to deploy and test. No game code depends on that.

### U32 — 2026-12-11 00:02 UTC
**User:**
Fix the on-foot rules holes: a frozen or fleeing Pilot should not act, and Hack should hit the foe in reach, not the first live one. Then run the checks.

**Assistant reply:**
Both holes are fixed.

- **Frozen or fleeing Pilot:** Move, Hide, Hack, Repair, Dismount and Remount now refuse to run. The feed says the Pilot cannot act. The lock clears when the timer ends.
- **Hack:** it now breaks the foe within Medium Range, not the first live one. If no foe is in reach, it says so and spends nothing.

Checks: `tsc` clean, 151 tests pass (4 new: frozen, fleeing, frozen dismount, hack in reach), `vite build` passes.

### U33 — 2026-12-11 01:23 UTC
**User:**
When the Pilot is frozen or fleeing, disable the on-foot buttons in the play rail (Move, Hide, Hack, Repair, Dismount, Remount) so the rail matches the engine lock. Also tidy the frozen-dismount test that builds the scene twice.

**Assistant reply:**
The rail now matches the engine lock.

- On foot, Move, Hide, Hack, Repair and Remount are disabled while the Pilot is frozen or fleeing. Dismount uses the same lock.
- They share the existing `locked` flag, so both sides use one rule.
- The frozen-dismount test now builds the scene once.

Checks: `tsc` clean, 151 tests pass, `vite build` passes. I did not view the disabled buttons in the browser, because there is no easy way to trigger Frozen in a live fight. The condition is the same flag the engine and the Move buttons already use.

### U34 — 2026-12-11 02:11 UTC
**User:**
okay, do we have enough to procedually generate video feeds in three.js using this as src of truth for generation? ie realtiem stremaing game casual but action if it comes up

**Assistant reply:**
Yes — the hard part is already there. The source of truth is enough.

What exists now:

- **`src/world/battle.ts`** is a live 3D battlefield. It takes engine units (`sync`), puts them at range bands, drifts the camera, and draws muzzle flashes, tracers and sparks on every shot. It already has a dismounted pilot figure.
- **Events are structured.** Every NPC shot is a `VolleyShot { from, to, roll, band, weapon }`, and the feed log has typed lines. These are easy to turn into camera cues.
- **Seeds are deterministic**, so a fight can be replayed into the same feed.
- **Frame capture already works.** `walkerShot.ts` renders to `toDataURL`, so the renderer can also give frames.

What is missing for a video feed:

1. **No video out.** Nothing calls `canvas.captureStream()` and `MediaRecorder`. We have stills, not a stream.
2. **No camera direction.** The camera drifts; it does not cut to the shooter, the target or the wreck on an event. This needs a small shot list: event → camera move → hold → cut.
3. **No broadcast layer.** The HUD is DOM. A feed needs the overlay burned into the frame: lower third, kill feed, shot clock.
4. **Thin animation.** Units float and slide. There is no walk cycle, recoil or collapse, so close shots look static.
5. **No pacing clock.** "Casual, action if it comes up" needs a continuous timeline with idle chatter and highlight triggers. Today the loop is turn and AP driven.
6. **No audio in the stream.** Audio is code-generated in the page, not mixed into the recording.
7. **Performance is not proven.** This VM runs software WebGL at about 2 fps. Capture here would record 2 fps. A real GPU should be fine, but I have not measured it.
8. **Browser only.** By design there is no backend, so the feed must run in a tab; no server-side stream.

So: yes for a generated, stylised feed. The first useful step is small — an event-to-shot-list director plus `captureStream` recording, with the overlay drawn into a composite canvas. Do you want me to build that prototype?

### U35 — 2026-12-11 02:46 UTC
**User:**
think like fallout 4 style fmv

**Assistant reply:**
Short answer: not yet. The engine can direct an FMV. The renderer cannot finish one.

Fallout 4's FMV is a made film. It mixes live-action plates with CGI, then adds a heavy 1950s newsreel finish: grain, gate weave, halation, letterbox, a score and voiceover. Our renderer is a real-time game view.

What we have that helps:

- **A shot source.** The engine gives typed events: who fires, at whom, the roll, the band, the weapon. That is a shot list waiting to be written.
- **Staging.** Units sit on range bands in a 3D wasteland, with a crawler, Mechs, NPCs and a pilot figure.
- **Determinism.** A seed replays the same fight, so a shot can be rendered again the same way.
- **No outside assets.** All models, textures and sound come from code, which matches the code-generated rule.

What is missing for an FMV:

1. **Faces and performance.** This is the real gap. FMV sells on actors: faces, hands, weight, hesitation. Our pilot is a capsule with a sphere head. No amount of post can fix that.
2. **A cinematic camera.** We have a drifting camera. FMV needs scripted dolly, crane and handheld shots, focal length changes, rack focus and cuts on action.
3. **An offline render pass.** FMV renders slowly at high quality. We render one fast pass for the screen. No depth of field, no motion blur, no supersampling.
4. **A finish.** No grade, grain, gate weave, halation or letterbox. No post-processing chain at all.
5. **Sound.** We have short synth cues. FMV needs a music bed, foley and voice.
6. **A sequencer.** A timeline that plays shots in order, holds each one, and renders to video. It does not exist.

So the honest target is not live-action FMV. It is **a stylised CG newsreel**: code-built shots of the Mech and the crawler, cut to the engine's events, finished like old film, with a narrator. No actors. That we can do.

What that build needs: a director module (event → shot list), a cinematic camera rig, a film-grade post chain, a 24 fps render-and-record step, and a mix. The first three are the work; the render step is short. Faces stay out of reach.

One limit: this VM renders with software WebGL at about 2 fps. A full FMV render here would take hours. A short 20-second test scene is realistic; a two-minute film is not.

Want me to build the director and one 20-second test scene, so you can see the look?

### U36 — 2026-12-11 02:47 UTC
**User:**
all those cmds have to virtual loopback if needed

**Assistant reply:** _(No text reply — the turn ended with tool calls only. The user sent U37 before a reply; the loopback note is in the reply to U37.)_

### U37 — 2026-12-11 02:48 UTC
**User:**
/steer i mean you need a fmv, i meant fullscreen prod gen video

**Assistant reply:**
Understood — not a pre-rendered film. You mean a fullscreen feed the game generates live. That is what the hub and the battle scene already are: one fullscreen three.js canvas with the HUD over it.

So the answer changes to: yes, and most of it is built.

What exists:

- **Fullscreen live scene.** The crawler hub and the battlefield render edge to edge under the HUD.
- **Engine events.** Shots, hits, wrecks and ranges arrive as typed data, so they can drive the picture.
- **FX.** Muzzle flash, tracers, sparks, dust, contact shadows and camera drift already fire from those events.
- **Seeded replay.** A fight can be played again into the same picture.

What is missing for a "casual, action if it comes up" feed:

1. **A director.** A small module that picks the shot: slow wide drift when calm; on a shot fired, cut to the shooter, then the target, then impact; return to wide. Today the camera only drifts.
2. **An intensity channel.** Wind, dust, light, shake and grain that rise with Heat and threat, so calm and action look different.
3. **Holds and cuts.** Shots of 2 to 6 seconds with clean cuts, not one endless orbit.
4. **A finish layer.** Grain, vignette and a subtle letterbox drawn over the canvas, so it reads as a feed and not a game view.

On the loopback: this machine has no sound card (`/dev/snd` is missing) and no ffmpeg. So no sound command can use a device. All audio stays in the page: `AudioContext` → `MediaStreamDestination` is the virtual loopback. The same stream feeds the speakers and any recorder. If we need a file, the page encodes it with WebCodecs; no shell tool.

Cost: the director and camera rig are one new module, about 200 lines, wired to the battle scene. Then one screenshot pass to check the look. This VM renders at about 2 fps with software WebGL, so the look is checkable but the smoothness is not — that needs a real GPU.

Want me to build the director and wire it into the battlefield?

### U38 — 2026-12-11 02:48 UTC
**User:**
show me scrennsh\hots

**Assistant reply:**
Here are the current fullscreen views.

**Crawler hub** — the live 3D background with the HUD over it, the Mech parked on the right.

![Crawler hub](shots/feed-hub-now.png)

**Fight on foot** — the battle scene, the Pilot out of the cockpit, opposition at range.

![Fight on foot](shots/play-foot.png)

**End of that fight** — the fight ran on while I was away and ended in a loss. The feed blurred under the result popup.

![Driven off](shots/feed-now.png)

The Pilot is now in the Medbay for a week and cannot deploy, so a new action shot needs a Downtime pass first. Say if you want me to rest the crew and grab a fresh battle shot.

### U39 — 2026-12-11 02:52 UTC
**User:**
GET all the stuff you removed back. wtf. wjeeres all thee town n legs

**Assistant reply:**
The deck town is back.

What I changed in [src/world/crawler.ts](src/world/crawler.ts):

- The hub now builds the crawler with `detail: true`, so the deck settlement and the scavenger layers return: houses, market stalls, awnings, cranes, rooftop gear.
- Static parts are still merged by material, so draw calls stay low.
- Moving parts stay separate and now animate: tarps, banners, awnings and flags sway.
- The four legs were not removed. They are in the same model and are visible in the shot.

Build and typecheck pass. The hub is on screen now:

![Deck town restored](shots/hub-town-restored.png)

Cost: the hub takes about 13 s to show on this machine (it was about 8 s), and runs at about 3 fps here because of software WebGL. A real GPU will be much faster.

One thing I did not restore: the original painted signs and wall textures. They took about 18 s to paint, and I replaced them with small flat ones. At this camera distance they look close. Say if you want them back too.

### U40 — 2026-12-12 00:46 UTC
**User:**
can we have a few settings to reduce the detail of the town etc that loads slowly? like ultra-low settigns for town? vs gppu settigns?

**Assistant reply:**
Added a **Display** setting for the crawler hub. It is in the dock, next to Deploy. Pick one of four levels:

| Level | What it builds | Time to open the hub | Frames |
| --- | --- | --- | --- |
| Ultra-low | hull and legs only | 6.4 s | 2.0 fps |
| Low | flanks and your Mech, no deck town | 10.4 s | 1.4 fps |
| High | the whole crawler, deck town included | 13.3 s | 1.2 fps |
| GPU | full detail, sharper frame | — | 0.9 fps |

Times are from a full reload to the dock in this browser. This machine draws with the CPU, so the fps numbers are low for every level; a real graphics card will be much faster at each level.

What I changed:
- `src/world/quality.ts` holds the four levels and saves your choice in this browser.
- `src/world/crawler.ts` builds only what the level asks for: town, flanks, cloth sway, Mech, dust, render scale, camera drift.
- `src/world/legacy/crawler.js` can now skip the town and the flanks one at a time.
- `src/ui/Crawler.tsx` has the Display popup. It closes on a pick, so you see the change at once.
- `src/ui/World.tsx` passes the level in, `GAPS.md` updated.

I checked it in the browser: I signed on, changed levels, saw the dock label and the saved value follow, and reloaded at each level. The tests (158) and the type check and the build pass.

![Ultra-low hub](shots/hub-ultra-low.png)

![Low hub](shots/hub-low.png)

![Display popup](shots/display-dialog.png)

### U41 — 2026-12-12 01:00 UTC
**User:**
/steer we need to sync and pull form github

**Assistant reply:**
GitHub is connected now, but the two repos do not share history, so I copied the newest files in and did not merge.

What I found:
- This folder had **no remote**.
- `teretzdev/union-walker` has 16 commits on `main`. Newest: "Name main as the source of truth", 12 Dec.
- `git merge-base` says the two repos have **no common commit**. A pull would mix two `package.json` and two `index.html` files. That would break the play table.

What I did:
1. Committed your earlier work: `b224828`.
2. Added `origin` → `https://github.com/teretzdev/union-walker.git` and fetched.
3. Copied the newest model files from `origin/main` into the app: `crawler.js`, `textures.js`, plus the `vendor/walker-src` snapshot.
4. Kept the town and scavenger switches, so the Display setting still works.
5. Added the three new running-gear materials (plate, dark, dust) and a small plate texture to `src/world/crawler.ts`.
6. Committed the pull: `238d954`.

Checks: type check passes, 158 tests pass, build passes. I opened the hub and looked: the crawler has the new two-knee legs, the deck town is still there, and the Mech still walks beside it.

![Hub after the pull](shots/hub-after-pull.png)

I did not push. Say the word and I push this branch to `union-walker`. If you want the play table to have its own GitHub repo instead, I can make one and push there.

### U42 — 2026-12-12 01:29 UTC
**User:**
Push this branch to the union-walker remote as its own branch, not main, so the checkpoint is on GitHub without mixing the two projects.

**Assistant reply:**
Pushed. The branch is on GitHub as its own branch, and `main` did not change.

- Branch: `salvage-union-play-table`
- Commit: `238d954` (the same as this folder's HEAD)
- `main` stays at `4319d89`
- Your local branch now tracks `origin/salvage-union-play-table`

I checked the remote branch list after the push: `main` and `salvage-union-play-table` are the only branches, and the new one is not `main`.

Look at it here: https://github.com/teretzdev/union-walker/tree/salvage-union-play-table

A pull request is not made. GitHub offers one at https://github.com/teretzdev/union-walker/pull/new/salvage-union-play-table, but do not open it if you want to keep the two projects apart. The branch is the checkpoint either way.

### U43 — 2026-12-12 03:38 UTC
**User:**
i wnat top combinge it all togetehr into a game

**Assistant reply:**
The two projects are now one game. The walker repo's rooms are inside the play table's crawler, and each room opens its part of the campaign.

What I added:
- A walk bar in the hub: **Outside, Bridge, Cantina, Mech bay**. It moves the camera inside the crawler.
- Each room is a real 3D place from the walker repo: the holomap table on the bridge, the mess counter in the cantina, the mech stalls in the bay.
- Each room opens its module: the bridge opens the sites, the cantina opens downtime, the mech bay opens the Mech fit-out.
- Drag to look around while you stand in a room. The bridge screens animate.
- Rooms are built the first time you enter them, so the hub still loads as fast as before. Only the room you stand in is drawn.

![Bridge](shots/hub-bridge3.png)
![Cantina](shots/hub-cantina.png)
![Mech bay](shots/hub-mechbay.png)

What I checked: I opened the hub in the browser and went into all three rooms, then went back outside. The bridge, cantina and mech bay all render, and the outside shot is unchanged. `npx tsc --noEmit` is clean, 158 tests pass, and `npm run build` passes.

What is still not one piece: a fight is a full screen of its own. You take a job from the crawler, the fight fills the screen, and you come back to the crawler. That is one app now, but the fight does not happen inside the bridge or the bay.

I committed this as `737b846` and pushed it to `salvage-union-play-table`. `main` is unchanged at `4319d89`.

Should I put the fight screen on the bridge holomap next, so a battle shows on the table where you stand?

### U44 — 2026-12-12 19:29 UTC
**User:**
The mech bay room shows generic stalls. Make it show my own Mech with the gear I have mounted, so the room matches the run.

**Assistant reply:**
Your Mech now stands in the mech bay room, with the gear from the run bolted on.

**What changed**
- A new `src/three/walkerGear.ts` gives every mounted System and Module a part on the frame: barrels sized by damage, missile pods, coils on a laser, lamps, dishes, a rigging arm, cargo racks, leg armour. When the hardpoints run out, parts stack aft.
- The bay room puts your frame in the starboard stall and drops the covered reserve that used to stand there. A work light lights it. The room camera now looks from the port aisle at your stall.
- The hub sends the mounted names, pattern and damage from the run. Pull or mount a part in the bay popup, and the Mech in the room is rebuilt with the new fit.
- The bay popup's own 3D view uses the same gear, and no longer has the dust cover in front of the walker.
- The room note lists the fit: "Mounted: …".
- The bay room note adds a Monospace fit line. Commit `0bb1066`, pushed to `salvage-union-play-table` (`main` untouched).

**Checked**
- `npx tsc --noEmit` clean, `npx vitest run` 158 pass, `npm run build` passes.
- In the browser as the Atlas: entered the mech bay, saw the walker with the laser barrel, shoulder gear and leg plates. Pulled Locomotion System in the bay popup, closed it, and the room's fit line dropped it and the frame rebuilt. No new console errors, only the usual WebGL warnings and the old favicon 404.

![Mech bay with your fit](shots/hub-mechbay-final.png)

The framing is my call: the Mech sits right of centre so the room note does not cover it. Drag in the room to look from another angle. Tell me if you want the camera closer.

### U45 — 2026-12-13 00:52 UTC
**User:**
The Mech in the mech bay room still crowds the right edge of the frame and sits partly under the room note. Pull the room camera back and centre your Mech so the whole frame and its mounted gear are clear on a wide screen and a tall one.

**Assistant reply:**
The bay shot now stands further back and looks straight at your Mech.

What changed:
- The room camera in [crawler.ts](src/world/crawler.ts) stands at the aft port corner and aims at the top of the starboard stall. The lens is 68°. A helper (`aimed`) works out the yaw and pitch from the eye to that point, so the Mech sits in the middle of the frame.
- The bay hides the walking town. That model is the whole hull at hub scale, so a small copy of it stood inside the room. It blocked the new, further-back view. The bridge and cantina keep it, because you see it through their glass.
- In [styles.css](src/styles.css) the room note is narrower (520px), and on screens under 720px it drops the prose and keeps the heading, your fit and the button. The walk buttons now sit just over the dock, so a tall window keeps a clear strip for the room.
- On a tall window the frame lifts a little (`lift: -0.09`) to stand in that strip.

Checks: `npx tsc --noEmit` clean, `npx vitest run` 158 pass, `npm run build` passes. I looked at the room at 1400×760, 952×928 and 900×1200: the whole Mech and its mounted gear are in frame and clear of the note. The stripped scout in the next stall still shows at the right edge on a wide window — it is room dressing, not your frame.

![wide](shots/hub-mechbay-wide2.png)
![square](shots/hub-mechbay-final2.png)
![tall](shots/hub-mechbay-tall2.png)

Not clear yet on a phone in portrait (560×940): the vitals card, the walk bar and the dock leave only a narrow strip, so they still cut across your Mech ([phone shot](shots/hub-mechbay-phone2.png)). Say if you want the phone HUD made lighter to open that strip up.

Commit `76013b0` is pushed to `salvage-union-play-table`, working tree clean.

### U46 — 2026-12-13 06:10 UTC
**User:**
Think up the most valuable next steps for the crawler hub and its rooms, including ideas nobody has raised yet, and rank them by value. Do not start on any of them.

**Assistant reply:**
Here is my ranked list. I did not start on any of these.

## Do first (small, high value)

**1. Put the campaign state into the rooms, not just the panels.**
The cantina should look empty when upkeep is due and busy when it is paid. The bridge holomap should show a pin for each site you have standing with. The bay floor should show a scrap heap the size of your bank.
Why: you asked for one screen with the game in it. Right now the 3D scene is scenery and the game is in popups. This makes the room tell you the state. The props already exist in the repo, so the cost is low.

**2. Fix the white rectangle on the hull.**
`textures.decal` and `materials.decal` are both `null`, so the bow decal plane draws as a plain white card.
Why: it is a visible defect in every outside shot, and the fix is small.

**3. Pick the display setting automatically.**
Time the first few frames and step the setting down (Ultra-low / Low / High / GPU) when they are slow, with a small "Display set to Low" note.
Why: a new player's first minute is currently 1–2 frames a second on a weak machine. They will think the game is broken before they see a room.

## Do next (medium)

**4. Fight where you stand, on the bridge holomap.**
Deploy from the bridge and run the action scene on the holomap table, with the hull glass behind it. No full-screen swap.
Why: it is the clearest way to make "combine it all" true. It also finishes the idea you already liked.

**5. Come home damaged.**
Return from a fight to the room you left from. The Mech in the bay shows the damage variant with smoke and hanging plate. The fight posts a note on the cantina counter.
Why: the damage variant already exists. This closes the loop between the fight screen and the hub, which is the weakest seam in the game now.

**6. Walk between rooms instead of teleporting.**
Click the hatch or the corridor in the room, and the camera walks you through it to the next room. Keep the walk buttons as a shortcut.
Why: the hull then reads as one place, not three slides.

**7. Fit gear in the bay itself.**
Click the frame or the gantry to open the fitting list in place, and watch the new System appear on the Mech as you pick it.
Why: the bay popup is the one module that already has a 3D hero. Making the room the editor is the strongest single upgrade for that room.

## Later (larger, or lower value now)

**8. Weather and time of day outside.** Dust storms, night with the hull floodlights on. This also gives the Floodlight and Scanner gear something to act on.
**9. Whole-hub keyboard control.** Number keys for the rooms, arrows to look, Escape to close a popup. Cheap, and it is the main accessibility gap.
**10. Watch a saved replay on the holomap.** Pairs with item 4, so the same scene does two jobs.

My pick if you want one thing: **1**. It is the cheapest way to make the hub feel like the game and not a menu behind a picture.

Two older offers still open, and lower value than the list above: painted sign and wall textures in place of the flat panels, and the push to `main`.

### U47 — 2026-12-13 06:15 UTC
**User:**
lets do 1 2 3 4 5 6 7 9
  do two older offers also then push

**Assistant reply:**
All eight items and the painted textures are in, and the branch is pushed. `main` is not pushed: it has newer walker commits that a plain push would replace.

**What changed**
1. The rooms show the week. The bridge holomap has a pin for each face who knows you. The cantina is lit and busy when upkeep is paid, and cold with stacked trays when it is due. The bay floor holds your scrap bank in crates.
2. The bow decal is painted again, so the white rectangle is gone.
3. A first visit that draws slowly steps the display down by itself and says so.
4. A job taken from the bridge runs on the holomap, with the bridge around the HUD.
5. You come home to the room you left. The result is written at the top, the damage shows on the frame, and the cantina counter carries the last log line.
6. Each room has a painted hatch with the next room's name. Click it and the camera walks you there.
7. Click the frame in the bay and the fitting list opens beside it, so the room stays in view.
8. Keys 1–4 walk between rooms, the arrow keys turn the head, Escape closes a panel.
9. The hull and the rooms use the imported crawler's painted plates, signs and decal again.

**Checks**
`npx tsc --noEmit` clean, `npx vitest run` 158 pass, `npm run build` passes. I looked at each screen in the browser: the painted hull, the bay with the hatch and the scrap heap, the bridge pins, the fed and cold cantina, the docked fitting panel, the holomap fight, and the return to the bridge with the note. The display step fired on this slow machine and saved "Low".

![Painted hull and bow decal](shots/hub-textures.png)
![The job on the bridge holomap](shots/hub-bridge-fight-live.png)
![Home on the bridge, with the result](shots/hub-home-note.png)
![Fitting the frame from the bay](shots/hub-bay-docked.png)
![Scrap bank and the hatch in the bay](shots/hub-bay-scrap.png)

**Not done**
`main` has 10 newer commits of its own (cranes, belly hatch, legs, phone controls). Pushing this work there would replace them, so I left `main` alone. The checkpoint is on `salvage-union-play-table` at `be19aca`. Say the word and I will merge `main` into this branch and push the merge, so both sets of work stay.

### U48 — 2026-12-13 06:57 UTC
**User:**
number 8 is important. weather and time of day outisde. Dust storms, night w hull floodlightso on,gives floodlight n scanner gear something to act on

**Assistant reply:**
Weather and time of day are in, pushed as `6699efe` on `salvage-union-play-table`.

**How it works**
- The week sets the sky: week 1 is dusk, week 2 is night, week 3 is day, and every fourth week a dust storm comes across. The hub, the rooms and the fight all use the same sky.
- **Night:** the sun goes, the sky turns dark, and the hull switches its own floodlights on. The bow and flank floods lay light on the ground, a warm lamp lights the deck, and the frame walking alongside carries a work lamp.
- **Dust storm:** the horizon closes in, the dust thickens, and a veil drifts across the screen. The crawler facts read "Dusk · dust storm".
- **On the field:** night and dust cost 2 on every shot. The HUD shows "DUST · −2 TO HIT" and the brief explains it.
- **Floodlights** (mounted System) light the range: the chip changes to "FLOODLIGHTS · FIELD LIT" and the shots keep their full roll.
- **Scanner** (Survey Scanner, Damage Assessor): a scan reads through the dust, so the cost is gone for the rest of the scene. I did not use a Scanner in the browser; only the new tests cover that path.

**Checks**
`npx tsc --noEmit` clean, `npx vitest run` 163 pass (5 new), `npm run build` passes. I looked at a night hull, a dust storm, a dust fight with the −2 chip, and a floodlit dust fight with the lit chip.

![Night, hull floods on](shots/hub-night.png)
![Dust storm across the hub](shots/hub-dust.png)
![Dust fight: 2 lost to the dark](shots/fight-dust.png)
![Floodlights lit: no shot lost](shots/fight-dust-floodlit.png)

`main` is still untouched: it holds the walker's own newer work, and a plain push would replace it. Say the word and I will merge and push it.

### U49 — 2026-12-13 07:16 UTC
**User:**
merge our work

**Assistant reply:**
The two projects are one repo now. Both `main` and `salvage-union-play-table` are at `2cecca3`.

**What happened**
- The two histories had no common parent, so I merged them with the unrelated-histories flag. Only `.gitignore` and `index.html` clashed.
- The game keeps the root `index.html`. The walker site keeps its own page at `vendor/walker-src/index.html`, and now reads three.js from the `vendor/three` folder that `main` brought.
- `main` had moved twice while I worked (cheap interiors, the headset entry out). A second commit merge brought those in with no clash, and the walker page picked up the newer build.
- `README.md` and `union-walker.zip` came across from `main`. I dropped the duplicate `src/*.js` copies that the merge would have put beside the game code; the same files live in `vendor/walker-src/src`, and they are newer there.

**Checks**
`npx tsc --noEmit` clean, `npx vitest run` 163 pass, `npm run build` passes. The game answers 200 at `/`. The walker page answers 200 and renders in the browser: the hull, the room markers, the view buttons. The screenshot is below.

![The walker site, served from the merged repo](shots/walker-site.png)

### U50 — 2026-12-13 22:58 UTC
**User:**
Look at the whole game as it stands now, including the weather and night work, and rank the most valuable next steps with why each is worth doing. Do not start on any of them.

**Assistant reply:**
I read `GAPS.md` and the code (`engine/`, `world/`, `ui/`). I started no work. Here is the order I would take, most valuable first.

**1. Give the field terrain: cover, line of sight, hazards.**
The fight is the main act, and today the ground is empty. Range bands, weapon range letters, the new dark and the floodlights all stay shallow when there is nothing between you and the target. Cover makes position a choice, and makes light matter: a rock in your floodlight is not cover, a rock outside it is. Size: large. This is the one change that lifts the feel of every other rule.

**2. Make jobs chain: consequences, deadlines, standing that bites.**
There are four encounters. The board reshuffles titles, but the fights repeat, and the patrons that remember you change nothing yet. A short chain per patron (a debt, a rival, a promised delivery) turns a week of jobs into a story. Size: medium.

**3. Let the crawler travel.**
The hull is the game's hero and it never moves. Eight sites exist as text only. A map, a journey between sites with a week of travel, and sites that change as you clear them give the hub a reason to have a horizon. It joins items 1 and 2: the place you drive to is the field you fight on. Size: medium to large.

**4. Make salvaging an action, not a payout.**
It is called *Salvage* Union. Wrecks pay half value on their own, so the best beat of the game (walking the wreck, rolling for it, finding a bent gun) is missing. A Salvaging roll, the Nuts and Bolts table, damaged gear and cargo limits turn scrap into a decision. Size: medium, and it needs little new art.

**5. Teach the first fight.**
The loop is real time and rolls run themselves, which is unusual. A new player does not know what to press, why a shot missed, or that night costs 2. One guided first scene, with a line on what each button does, plus quiet hints when a shot is lost to the dark, would remove most of the early confusion. Size: small to medium. Good value per hour.

**6. Let the player make their Pilot and pick a chassis.**
Six pregens, no background, ideal, flaw or keepsake choice, no real advancement pick. Creation is cheap replay value: it makes a second campaign feel different without new content. Size: small to medium.

**7. Show in play what gear does here, not what the book says.**
The sheets list gear, and the fight uses a subset. A one-line "what this build does with it" per item, and a lookup while playing, removes the guesswork. Size: small.

**8. End the run with a summary.**
The fight replay recorder already exists. A campaign recap (weeks, jobs, wrecks, standing, who remembers you) gives the loop a shape and is cheap. It also makes a good screenshot for a stranger. Size: small.

**Below these:** custom difficulty and encounter scaling; audio music; save slots and export polish; the table features (a second seat, GM tools). The last group is large and serves a different product, so it should wait until the solo loop is deep. Performance and keyboard-only play come last; the hub runs at about 2 fps only in software WebGL, so real machines are fine.

One note on the design: I kept action economy and turn order out of this list on purpose. You asked for no turns and no pauses in the loop, and the darkness work follows that. Restoring initiative would fight your own brief.

### U51 — 2026-12-13 23:06 UTC
**User:**
these are all great

**Assistant reply:**
Cover, line of sight and hazards are in, on both `main` and `salvage-union-play-table` at `c4ba423`.

**What the field does now**
- Every job lays out a ground from its seed: wrecks, walls, rocks and earth crests stand in the range bands. The far side holds cover for the opposition, the near side holds what the crew can use.
- A target behind cover costs the shot 1 or 2. A crest or rock is 1; a wall or wreck is 2. Area Effect and Snipe weapons go over the top.
- Cover works both ways: your own cover takes the same points off incoming fire.
- Fire and collapsing ground take 2 SP and 1 SP from whoever stands in the band, every 4 seconds, for both sides. Move a band and it stops.
- The HUD names it: `COVER · −1 TO HIT`, `TARGET IN COVER · −1`, `BURNING GROUND`. The action brief names the ground in your band. The feed reports each shot lost to cover and each burn.
- The battlefield draws the same pieces the rules read, so the wall that eats your shot is the wall in front of you.

**Checks**
`npx tsc --noEmit` clean, `npx vitest run` 173 pass (10 new in `src/engine/terrain.test.ts`), `npm run build` passes. I deployed a job in the browser and saw the wall, the rocks, the fire glow and the unstable ground, the two chips, and the feed lines "Cover (the crest): 1 off the incoming shot" and "Burning ground takes 2 SP from…". I did not try every cover kind or the Area Effect bypass by hand; the tests cover them.

![A job fought with cover and fire on the field](shots/field-cover.png)

### U52 — 2026-12-14 02:42 UTC
**User:**
use this as new destination: branch on GitHub: https://github.com/teretzdev/dungeon-town/tree/freebuff/aaf759821fc893c1cc62798d

**Assistant reply:**
Moved the work to the new branch and pushed it.

**What changed**
- Merged the `dungeon-town` history into the game history (two unrelated histories), so one branch now holds both.
- The game keeps the root `index.html`, `package.json`, `src/` and the lockfile.
- The Riverwatch scene moved to `vendor/riverwatch/` (`index.html`, `export.html`, `src/`, `test/`, its own `package.json`). I changed its asset links to relative paths so it still loads from that folder. Run `npm install` inside it to view it.
- The Blender scripts, `assets/LeePerrySmith.glb` and the `files/` renders and gallery did not move, because they did not clash.
- Merged `.gitignore` and rewrote `README.md` for the new layout and the new source of truth.
- `vite.config.ts`: the test runner now skips `vendor/**`, so the imported `node:test` file is not picked up.

**Pushed**
- `2ff418d` on `teretzdev/dungeon-town`, branch `freebuff/aaf759821fc893c1cc62798d` (fast-forward from `fe5a152`).
- `main` in that repo is unchanged at `d953613`.
- `origin` still points at `union-walker`; I did not push there this turn.
- Commits: `56301ae` brings the project in, `2ff418d` parks the scene under `vendor`.

**Checked**
- `npx tsc --noEmit` clean, `npx vitest run` 173 tests in 12 files pass, `npm run build` passes.
- Dev server starts and answers 200 on `localhost:3000`.

**Not checked**
- I could not look at the game. The new preview host answers 403 "This preview is private" to the cloud browser, so no screenshot. The panel is open on that URL — please look at it and say if the hub shows.

### U53 — 2026-12-14 02:49 UTC
**User:**
Open the game from the branch root and the Riverwatch scene in vendor/riverwatch, confirm both still load after the move, and fix whatever broke.

**Assistant reply:**
Both pages load. Nothing broke, so I changed no code this turn.

The Cloud browser answered 403 on this VM's preview link, so I built a browser inside the VM instead: I fetched the missing Ubuntu libraries and fonts into `/tmp` with no root, and ran headless Chromium (Playwright) against the dev server.

**Game from the branch root** (`/`)
- Rendered the sign-on screen: "Sign on with Crawler #279", the six pilots, the selected Commodore sheet, the orange "Sign on" button, and the 3D crawler behind.
- WebGL context created, React mounted, no console errors. One harmless `texImage3D` warning.

![Game at the branch root](shots/game-root.png)

**Riverwatch scene** (`/vendor/riverwatch/index.html`)
- Rendered the junkyard stronghold: "1,704 bales · 409 m of wall · 5 gates", the 3D / WALL / PLAN buttons, orbit hint.
- WebGL context created, no errors. One warning: `THREE.Clock` is deprecated.

![Riverwatch scene under vendor](shots/riverwatch-vendor.png)

**What I checked for breakage**
- All module requests on both pages return 200, and `three` resolves for the moved scene.
- `vendor/riverwatch/index.html` and `export.html` use relative links, so they work from the new folder.
- `test/mapWall.test.js` still finds `../src/mapWall.js` in its new place.
- The `files/` gallery and `files/level-3d.html` viewer do not point at the old root paths; the viewer loads three from a CDN.
- `tsc --noEmit`, 173 tests and `npm run build` still pass; the working tree is clean at `2ff418d`, which is what the GitHub branch has.

**One limit, not a break:** `npm run build` only builds the game. The `files/` gallery and the model viewer are plain static pages, so they need the dev server (or a static host of the folder) to be seen. Tell me if you want the build to include them.

The two images are in `shots/`, which is gitignored, so they are not on the branch.

### U54 — 2026-12-14 03:19 UTC
**User:**
The production build only ships the game, so the files/ gallery and files/level-3d.html viewer are missing from a build. Make the build include them too, and confirm they open. we alsso need to make sure all views are full lvideo like before. these panes wont cut it.

**Assistant reply:**
Build and views are done. All checks pass.

**Build now ships the gallery**

`vite.config.ts` copies `files/` into `dist/files/` after the bundle. The pages keep their relative links, so they work at any host.

Checked on the built site (`vite preview`):
- `dist/files/` has 55 files: both HTML pages, the .glb models, the .blend files and the images.
- Gallery: 15 images, none broken, links intact.
- Viewer: canvas runs, 2575 meshes, both animation mixers play, three model buttons switch the scene, no console errors.
- Every gallery request returns 200.

![gallery](shots/files-index.png)
![3D viewer](shots/files-level-3d.png)

**Full-screen views, no panes**

- The bridge fight no longer runs in a holomap box. The fight stage fills the window in every case (`fightRoom` and `.stage.inset` removed).
- The Mech bay sheet no longer holds its own small 3D viewport. Opening the bay walks you into the bay room, and the sheet sits at the side over the live scene, so the frame you fit stays in view.
- Module sheets are now full-height panels at the right edge with a soft scrim. The scene stays visible next to them instead of being hidden behind a blurred backdrop.

Checked with a headless browser against the build: the hub, the bay sheet and the job board show the 3D scene at 1440×900 with the sheet over it, and the fight stage measures the full window with no `inset` class. No page errors.

![hub](shots/game-hub.png)
![fight](shots/game-fight.png)

**Checks:** `tsc --noEmit` clean, 173 tests pass, `npm run build` passes.

I did not view the workshop, sites, log or files sheets, and I did not open the gallery from a phone-sized window. Changes are in the worktree, not committed.

### U55 — 2026-12-14 05:01 UTC
**User:**
Commit all uncommitted work and push it to the branch on GitHub, then give me the link.

**Assistant reply:**
The work is committed and pushed. The branch is clean.

**Commit:** `d1e4fcf` — "Ship the gallery with the build and keep every view full screen." It holds 8 changed files.

**Push:** `dungeon-town` branch `freebuff/aaf759821fc893c1cc62798d` went from `2ff418d` to `d1e4fcf`.

Link: https://github.com/teretzdev/dungeon-town/tree/freebuff/aaf759821fc893c1cc62798d

Commit link: https://github.com/teretzdev/dungeon-town/commit/d1e4fcf

I did not run the build or tests again for this step, because the code did not change. The earlier checks passed: `npx tsc --noEmit`, `npx vitest run` (173/173) and `npm run build`.

### U56 — 2026-12-14 05:04 UTC
**User:**
when i goto the published site, its the hacked site movie

**Assistant reply:**
The game was never on a published site. The URL you opened is a different project: a demo film page called "hacked-site-film-transfer". I left it alone.

I made a new site and published it:

- Game: https://salvage-union-g5m0ei.freebuff.site
- Gallery: https://salvage-union-g5m0ei.freebuff.site/files/
- 3D viewer: https://salvage-union-g5m0ei.freebuff.site/files/level-3d

I opened it in the Browser panel.

What I checked on the live URL: the page shows "Salvage Union — Play Table" with one full screen canvas. I picked the Atlas pilot and signed on. The hub came up with 4 jobs, "Commodore in the Atlas", and the nav buttons (Outside, Bridge, Cantina, Mech Bay, Deploy). The gallery loaded 24 of 24 images. The viewer drew 2575 meshes and its two animations, and the loading bar cleared. The console had no errors.

Notes:
- The hub showed "Display set to Low" because my test browser draws with the CPU, not a video card. Your browser should pick a higher setting.
- I added a small `deploy/` folder (`worker.js` and `manifest.json`) to send the build to the site. It is not committed yet. Say the word and I will commit and push it with the rest.

### U57 — 2026-12-14 05:47 UTC
**User:**
On the published site, start a job from the hub and play one fight to the end, then tell me anything that breaks on the live build. I want to know the game works there, not only the hub.

**Assistant reply:**
I played fights on the live site. They work. Here is what I saw.

**Live run 1 (Commodore, HAULER):** pick pilot → Sign on → Deploy → Take the job ("Raider Sweep") → brief card → Roll out. The fight ran on its own clock, both foes went down, and the "Job done" card showed 2 + 4 scrap from the wrecks and 3 from the patron. I clicked Return to the crawler: the hub showed Week 2, 9 scrap, Structure 26/30, and the save in localStorage. Total fight time: 38 s.

**Live run 2 (Socrates, SOLDIER):** won again. At the end I clicked Save fight log: the download `salvage-union-toll-road-2399488990.json` (6.4 kB, 16 events) saved, and the card said "Replay saved · seed …".

![Mid-fight on the live build](shots/livefight-live.png)
![Fight end card](shots/livefight-end.png)
![Back at the crawler](shots/livefight-hub-back.png)

**What is wrong on the live build:** only one thing, and it does not stop play. The console shows:

`THREE.WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`

The line is `src/world/wasteland.ts:21` (`renderer.shadowMap.type = THREE.PCFSoftShadowMap`). three is 0.186, and that shadow type is gone in it, so shadows draw with the harder PCF type. No errors, no HTTP failures, no page errors.

**Side note:** the game itself put "Display set to Low" on the hub, because my headless browser has a software renderer.

**What I did not check:** sound, phone sizes, a second job after the first, and how it looks on a real graphics card.

Do you want me to change that one line to `THREE.PCFShadowMap` and redeploy?

### U58 — 2026-12-14 06:12 UTC
**User:**
there is a lot wrong with the game. the fight sequences are boring without an real intro or outro or any variety. we should have multiple intros and outros to pick form and that shape the events that occur for gameplay. also, i couldnt fix my mecha. if the btn exists, i didnt see it. i also think depending on the view, a lot of ui should be invisible. only the obvious choices you can make should be seen.

**Assistant reply:**
I made the three changes and checked them in a real browser on a local build.

**1. Intros and outros.** Each job now has three intros on the brief card and three outros on the result card. They change the game, not only the text:

- *Scout the ground*: the opposition starts one band further out, and you get +1 to every shot.
- *Walk into it*: they start one band closer and open fire almost at once.
- *Roll in quiet*: no change.

Outros change the payout: *Hold the field* pays 9 scrap on the job I played, *Strip it bare* paid 14 scrap but added 1 Stress and cost one step with the patron, *Hand the site over* pays half and settles the crew.

![Brief card with the intro choice](shots/local-brief-ambush.png)
![Result card with the outro choice](shots/local-result-strip.png)

**2. Repair.** You could not find it because it lived only inside Downtime. Now the Mech Bay sheet shows a Repair block at the top ("Weld 2 SP" / "Restore all 8 SP" with the scrap price), and the hub dock changes to *Repair 22/30 SP* when the frame is damaged. I clicked Restore all and it went to 30/30 and took the scrap.

![Repair on the hub dock](shots/local-hub-repair.png)
![Repair inside the Mech Bay sheet](shots/local-bay-repair.png)

**3. Less UI.** In a room, the dock shows only Deploy; the room's own action is on its card. While any sheet is open, the dock and room buttons hide. In a fight, the feed is hidden until you press Feed, so the weapons and the move buttons are the only obvious choices.

Checks: `tsc` clean, 184 tests pass (11 new for intros, outros and repair), build green, and the playthrough above ran on `vite preview` with no console errors. The changes are not committed and not on the live site yet.

### U59 — 2026-12-14 06:45 UTC
**User:**
I answered your questions:

Do you want these changes on the live site now?
we need about 20x more varity  for intros and outros and enemies and events. if we need to travel for a while, we have to wait on travel til start mission with realworld timer and come back once union crawler has got tehre. but it all should be full video and occuring.

Should I commit and push this work to the dungeon-town branch?
No commit

Continue using these answers.

**Assistant reply:** _(No text reply — the turn ended with tool calls only. The user sent U60 before a reply; the answers were carried into the reply to U60.)_

### U60 — 2026-12-14 06:46 UTC
**User:**
this is teh salvgae-iunion project not modular town whatveer

**Assistant reply:**
You are right. This workspace is the Salvage Union play table: `package.json` is `salvage-union-play-table`, and the README is "Salvage Union — play table". "dungeon-town" is only the name of the git repo that holds it. I will not call it a town again.

Nothing was committed and nothing was deployed. The intros, outros, repair and UI work is still only in this folder, as you asked.

Your next request was about variety and travel:
- about 20 times more intros, outros, enemies and events
- travel with a real-time timer, then start the mission when the crawler arrives
- all of it in full-screen moving scenes

Do you want me to start on that now?

### U61 — 2026-12-14 06:47 UTC
**User:**
Start the bigger variety pass: many more intros, outros, enemies and events, each with a clear effect on the fight. Keep it uncommitted.

**Assistant reply:**
The variety pass is in, uncommitted, and the preview is open on the right. Here is what I added and what I saw.

**Intros: 3 → 12.** Each one changes the fight in a different way, for example:
- *Scout the ground*: they start one band out, +1 to hit.
- *Hammer the gate*: +2 to hit, reactor starts at 4 Heat.
- *Dust cover*: cover at your band, but the dust costs you 1 on every shot.
- *Shell the ground*: burning ground at your feet.
- *Call the barrage*: burning ground under them.
- *No quarter*: +2 to hit, but 2 Stress.

**Outros: 3 → 12.** They move scrap, Stress, standing and repairs, for example *Tow the wrecks home* (+3 Tech 1 scrap), *Patch from the wrecks* (+3 Structure), *Sell the site* (+4 Tech 2 scrap, patron −1), *Strip and vanish* (double scrap, +2 Stress, patron −2).

**Enemies: 8 new profiles, 5 new encounters (9 in total).** New roles: light raider, ram bruiser, artillery, jamming support, long-range sniper, flak squad, wasp swarm, hound pack.

**Mid-fight events: 10 kinds, 2 per fight** (at 4 s and 12 s). Examples: reinforcements, fire breaks out, the ground gives way, reactor spike, dust squall, a wreck rolls in for cover, salvage spotted. Each one changes the fight and shows a banner over the live scene.

![Brief card with 12 intros](shots/variety-brief.png)
![A mid-fight event over the live scene](shots/variety-event-live.png)
![Result card with 12 outros](shots/variety-result.png)

**Also fixed:** Pilots and creatures now lose HP before they die. Before, any hit on them ran the critical table, so a whole wasp swarm died to one shot.

**What I checked in the browser on the local build:** 12 intro cards and 12 outro cards, 9 free-roam encounters, a Wasp Nest fight with 3 hostiles, a Corpo Lance fight that showed the "Fire breaks out" and "A wreck rolls in" banners and the "SQUALL −2 TO HIT" chip, and *Cut for parts* paying its flat Tech 3 scrap into the crawler bank. `tsc` is clean, 200 tests pass, and the build is green.

**What to know:** a fight can end in a few seconds when three weapons fire at once, so the events only appear in fights that last past 4 s. The travel timer you asked about is not started yet.

### U62 — 2026-12-14 07:26 UTC
**User:**
Add travel to jobs: a real-time countdown while the crawler drives to the site, shown in a full-screen moving scene, and the job starts when it arrives. Keep it uncommitted.

**Assistant reply:**
Travel is added. The crawler now drives to the site in real time, and the job starts when it arrives. The work is uncommitted, and the preview is open on the right.

**What happens now:** you take a job, and the hub is replaced by one full-screen scene: the crawler on the move, dust going past, the destination name, a big countdown and a progress bar. There are no panels and no buttons. When the clock hits 0:00, the fight brief opens with that job.

![Driving to the site](shots/travel-final.png)

**The drive:** 24 to 44 seconds, fixed by the site and the week, so the same job is always the same drive. The screen shows the time left and the distance ("10 km of dead road").

**Leave and come back:** the trip is saved in the browser. Reloading the page keeps the drive running with the time that is left. If the drive ends while the page is closed, the job starts by itself when you return.

**What I checked on the local build:**
- Clicking a job opened the travel screen for "The Rust Chapel" with a live countdown, one full-screen canvas and no panels.
- The countdown reached zero and the job brief opened by itself (14 s and 17 s in two runs).
- A reload with about 2 seconds left showed the travel screen again, the clock kept going, and the job started.
- No console errors. `tsc` clean, 205 tests pass (5 new for the drive clock and save), build green.

**Not done:** there is no "skip the drive" button, because you asked for the job to start on arrival. The legal footer is hidden during travel so it does not sit over the scene.

### U63 — 2026-12-14 07:44 UTC
**User:**
/steer the startup shouldnt be six cards of mechs to choose from, it should be a hangar full of mecha and we choose by the camera doing cool shit and noises and illuminating our choices by mose over. if click, we get close or in that mecha powered up and confirm or go back.

**Assistant reply:**
The start screen is now a hangar, not six cards. It is uncommitted, and the preview on the right shows it.

**How it works:**
- Six Mechs stand on lit pads in one dark bay. The camera drifts on its own, so the scene is never still.
- Move the pointer over a frame: its lamp and floor ring light up, a servo ticks, and the name shows at the bottom ("Atlas · Commodore").
- Click a Mech: the camera moves in to a close shot, the lamp flares and the frame shudders as the reactor catches. The numbers, weapons and chassis ability come up in a panel.
- The panel has two choices only: **Step back** (or Escape) returns to the row, **Confirm** signs on and opens the hub.
- A row of Mech names at the bottom also works, for keyboard and touch, because hover does not exist on a phone.

![The hangar](shots/hangar-wide.png)
![Hovering a frame](shots/hangar-hover.png)
![Stepped in, ready to confirm](shots/hangar-focused.png)

**What I checked in a browser on the local build:**
- No cards, one full-screen canvas; hover found a Mech and lit its name.
- Click stepped in; the panel showed Atlas with its stats; Step back returned to the wide shot.
- Picking Brawler and pressing Confirm reached the hub with "Socrates in the Brawler".
- No console errors. `tsc` clean, 205 tests pass, build green.

**Not checked:** the sounds by ear (the code runs without errors), touch on a phone, and a narrowed window. The hangar is the heaviest scene in the game, so a slow machine may need the display setting lowered after sign-on.

### U64 — 2026-12-14 08:10 UTC
**User:**
In the hangar start screen, make the whole stall clickable and hoverable — the pad and the floor ring as well as the Mech — so pointing at a bay is enough. Keep the same step-in and step-back flow.

**Assistant reply:**
The whole stall now answers the pointer: the Mech, its pad and the floor ring. The step-in and step-back flow is the same.

**What changed:** the pointer test in the hangar now checks the bay, not only the frame. Point anywhere on a stall — deck, ring or Mech — and that bay lights up, ticks and shows its name. A click there steps in, and the panel works as before.

**What I checked in a browser on the local build:** I swept a grid of pointer points over the floor and the stalls and got 137 hits, many of them on the deck below the frames (for example "Mantis · Blackjack" at the deck level). Clicking the deck of that stall stepped into Mantis, and Step back returned to the wide shot. No console errors. `tsc` clean, 205 tests pass, build green.

The work is still uncommitted, and the preview on the right has the new build.

### U65 — 2026-12-14 08:14 UTC
**User:**
Think up the most valuable next steps for this Salvage Union game from here, including ideas nobody has raised yet, rank them by value with a reason for each, and do not start on any of them.

**Assistant reply:**
Here is what I would do next, best value first. I did not start any of it.

**1. Fix fight pacing.** Fights end in 3 to 15 seconds with three weapons on one trigger, and weak foes die to one hit. Longer fights make the intros, events and outros matter.
*Cost: small.*

**2. Publish the current build.** The live site still runs the old version, and all of this work is uncommitted. Players cannot see the hangar, travel or events until it ships.
*Cost: small.*

**3. Teach the game on the first job.** A new player meets SP, EP, Heat, Push and cover with no explanation. Add a short guided first contract and a glossary that opens from any screen.
*Cost: medium.*

**4. Make it work on a phone.** The hangar and the hub are heavy 3D scenes, and nothing has been checked below desktop size. One performance gate plus a phone layout decides whether people can play at all.
*Cost: medium.*

**5. A daily contract with a share code.** Take the date as the seed, so every player gets the same job that day. Give a short code to compare results, with no server. This gives a reason to open the game again tomorrow.
*Cost: small to medium. Nobody has raised it.*

**6. Cinematic fight moments.** A short camera move and a slow-motion beat on the hit that ends a fight, and on a critical. It adds drama without new rules, and it fits the look you are building.
*Cost: small. Nobody has raised it.*

**7. Road events during travel.** The drive is a countdown with nothing to do. Add one choice on the way, such as a stalled convoy or a shortcut across bad ground, that changes the next fight.
*Cost: small.*

**8. Battlefield toys.** One-shot actions on the field: drop a crane on a foe, open a fuel line, call a smoke wall, or make a called shot at a weapon. This gives a player choices beyond pressing fire.
*Cost: medium.*

**9. Give the 240 crew a job.** Crew is only a number now. Add roles, such as a medic who clears Stress or a mechanic who welds 2 SP a week, so downtime has a decision in it.
*Cost: medium.*

**10. Check the rules against the quickstart.** Fill the gaps the engine does not use yet, such as Weapon Link, and verify the tables and costs. This keeps the game honest for a table that knows Salvage Union.
*Cost: medium.*

**11. More than one Mech per run.** A small garage of frames to pick from before each job, with the loadout choice that goes with it. This is the biggest replay gain, and the biggest job on this list.
*Cost: large.*

**12. Protect the save.** One browser save with no backups means one bad load loses a run. Keep three dated snapshots and offer the export when the run is long.
*Cost: small.*

**13. An ambient sound bed.** Engine hum on the road, wind on the deck, a low drone in the hangar. Right now only short effects play, so quiet scenes feel empty.
*Cost: small.*

**14. Access and comfort options.** Text size, a stronger contrast mode for the dim HUD, and keyboard control in the hangar. The palette is red on brown, which is hard for some players to read.
*Cost: small to medium.*

If you want one thing first, I would take **1 and 2 together**: make fights last long enough to show the new systems, then put it on the live site.

### U66 — 2026-12-14 10:15 UTC
**User:**
Travel is a countdown with nothing to do. Add one choice on the road that changes the next fight, so the drive feels active without breaking the arrival timer.

**Assistant reply:**
The drive now has one choice. It costs no time, so the crawler still arrives on the clock.

![The road choice](shots/road-card.png)

**How it works:**
- Part way through the drive a card opens on the left: a scene on the road, such as a hauler in the ditch, a gate, a washed-out ford, a live reactor in a wreck, or a turn onto the flats.
- Two ways through. Each shows what the crew does and the trade. For example, "Take the flats": they start one band further out, but soft ground sits at your band.
- The choice changes the next fight before the first shot: position, cover, bad ground, heat, Stress or scrap. It is not a caption.
- Pick one and the card becomes a single line with the trade. The clock keeps running, and you arrive on time either way.
- Ignore the card and you arrive with the field unchanged.
- The fight HUD shows the choice as a chip, such as "ROAD · TAKE THE FLATS", so you can see what the drive did.
- The dilemma is dealt from the job seed, so a reload shows the same one, and the pick is saved with the drive.

**What I checked in a browser on the local build:**
- Signed on, took a job, and the card opened mid-drive: "A turn onto the flats".
- Picked "Take the flats". The card showed the trade, and the clock went 0:20 to 0:17.
- The job then started with the chip "ROAD · TAKE THE FLATS".
- On another run I let the card pass: the job started with no road chip, as planned.
- No console errors. `tsc` clean, 215 tests pass (10 new), build green.

**Not checked:** the card on a phone, and the sounds by ear. The work is uncommitted, and the preview on the right has the new build.

### U67 — 2026-12-14 10:34 UTC
**User:**
Add a short camera move and a slow-motion beat on the hit that ends a fight and on a critical hit. I want fights to look dramatic, not just play well.

**Assistant reply:**
Fights now slow down and step in on two hits: a critical, and the hit that ends the job.

![The finishing beat](shots/beat-finish.png)

**What happens:**
- **Critical hit.** A natural 20 on a living target stops the moment: the fight clock drops to about a third of its speed, the camera cuts to a low, close three-quarter shot of the target, sparks fly twice, and the screen bars in with "CRITICAL HIT" and the target's name.
- **The hit that ends the job.** The same beat, held longer, with "FIELD CLEAR" if you win or "DRIVEN OFF" if you lose.
- The camera holds the pose for the whole beat, then returns to the normal drift.
- The result card now waits for the beat, so the last shot is seen before the job closes.
- The roll card hides during a beat, so the copy stays clear.
- The order is: bars, camera in, hit, label, camera back, result card.

**What I checked in a browser on the local build:**
- A critical on my Mech showed "CRITICAL HIT · BRAWLER", with the camera close on the frame as the shot landed.
- A finishing hit showed "FIELD CLEAR · TROOPER B", with the camera on the kill.
- Timing, recorded by watching the page: the beat opened and closed over 2399 ms, and the result card appeared at the same moment the beat ended.
- No console errors. `tsc` clean, 219 tests pass (4 new), build green.

**Not checked:** the speed change by eye. The code scales the fight clock and the 3D world to about a third during a beat, but I did not measure that speed in the browser. I also did not check the beats on a phone.

The work is uncommitted, and the preview on the right has the new build.

### U68 — 2026-12-14 11:44 UTC
**User:**
Fights still end in a few seconds, so the intros, mid-fight events and outros barely show. Make fights last long enough for those systems to matter, then check a few fights end to end.

**Assistant reply:**
Fights are now exchanges, not bursts. They run long enough for both mid-fight events, and the outro still follows.

**What changed:**
- **One trigger at a time.** After any shot, all weapons wait 2.2 s before the next can fire.
- **Slower reload.** A cold weapon recycles in 4.4 s, plus 0.6 s for each point of Heat.
- **The opposition acts every 6 s,** not every 2.4 s.
- **Bigger fights.** Each encounter now fields 3 to 8 hostiles instead of 2 or 3, and hostiles take 2.2× (Mechs) or 2× (people and creatures) their printed pools. The rules, weapons and tables are unchanged; this is a scene-scale setting.
- Salt Ambush is now a hold-out job, because a dug-in Ironbreaker could not be broken in a fair time.
- New file `src/engine/tempo.test.ts` drives the real rules with a crew that fires every weapon as soon as it recycles, and checks the clock on all nine encounters.

**Fight length, same rules, all nine encounters:** 14 s (Toll Road) to 43 s (Convoy Run). All nine are won, and both events fire in all nine.

**End-to-end in the browser (a bot that only fires and advances):**
- Toll Road: 48 s, won. One event banner seen, one finishing beat.
- Wreckers: 63 s, lost. Both events fired at 37 s and 56 s, one beat.
- Raider Sweep: 101 s, lost. Both events fired, one beat.

The two losses are real: the bot does not use cover, abilities, Push or repairs, and the crew's 25 SP runs out in a long fight. The simulator says the same crews win when they keep their footing. Crew durability against long fights is the next thing to tune.

**Not checked:** timing on a normal-speed computer. This test machine uses a software renderer, so wall time ran about 3 to 6 times the fight clock; expect shorter wall times on your machine. I did not check a phone.

`tsc` clean, 221 tests pass (6 new), build green. The work is uncommitted, and the preview has the new build.

### U69 — 2026-12-14 12:14 UTC
**User:**
Review the uncommitted work in this Salvage Union repo with fresh eyes: simplify the new hangar, travel and event code, remove anything not needed, and keep the cleanest version.

**Assistant reply:**
I reviewed the new hangar, travel and event code and kept the plainest version. All changes stay uncommitted.

**Removed**
- **`frameLock`** in `src/engine/pacing.ts`: a leftover helper that nothing called.
- **Four copies of the same string hash** (`travel.ts`, `road.ts`, `events.ts`, `terrain.ts`). Now one `hashText` in `src/engine/core.ts`.
- **`HangarVariant`**: a rename of `WalkerVariant` that only added a step.
- **Two dead fields on the hangar's stall record** (`ring`, `baseRot`): neither was read. The sway is now one line.
- **The unused `stepped-in` class** on the start screen: no style rule used it.
- **A debug switch and an unused import** in `src/engine/tempo.test.ts`; the fight simulator there is now local, not exported.

**Simplified**
- **Arrival.** `App.tsx` had the same "clear the trip, start the job" steps in two places. They are now one function, `finishTrip`.
- **Event lookup.** `engine/events.ts` searched the event list twice by hand. It uses the existing `eventById` helper instead.
- **Drive bar.** `Travel.tsx` had a guard for a zero-length drive that cannot happen.
- **Comments.** I corrected the event-timer note: fights are no longer short.

**Checked**
- `tsc`: clean. 221 tests pass. Build: green.
- I loaded the start screen in the browser. The hangar draws, the six names list, and a click on Atlas steps in, lights the pad ring and shows the stats panel with "Step back" and "Confirm". No page errors.
- I did not re-check the travel screen or a fight in the browser after these edits. The changes there are small, but they are unverified on screen.

One thing I left as it was: `tripArrived` looked unused from the tests, but `App.tsx` uses it to start a drive that ended while the page was closed, so it stays.

### U70 — 2026-12-14 13:00 UTC
**User:**
Fights now last long enough for the intros, events and outros. Look at the whole conversation and list the most valuable next steps for the play table, including ideas nobody has raised yet, each with why it is worth doing. Rank them by value and do not start on any of them.

**Assistant reply:**
Here are the next steps I would take, ranked. Nothing is started.

## 1. Make the fight clock run on real time, not on frames
The fight loop adds up the time between frames, but it caps each step. When the browser is slow, the fight clock falls behind the wall clock. I saw this in testing: the events set for 4 s and 12 s of fight time showed at 41 s and 76 s of real time on a slow machine.
**Why:** every system you just built — intros, events, beats, outro — is timed on this clock. Fix it and the pacing you tuned stays the same on a fast computer and a slow one. Without it, a slow machine turns a 20 s fight into a 100 s one.

## 2. Give the mid-fight events one answerable choice
An event banner is 5 s of reading. Add one button for a short window: brace for the collapse, duck the squall, rush the salvage. No answer means the current effect.
**Why:** events are now guaranteed to fire, but the player only watches them. One tap turns them from scenery into decisions, and it costs almost no new rules — the effects already exist.

## 3. Balance the crew against the longer fight
The crew still has 25 Structure, and the opposition hits every 6 s. A player who only fires and walks forward lost 2 of 3 test fights, and Wreckers is close to unwinnable.
**Why:** a longer fight collects more damage, so the same stat line that was fair in a 6 s fight is harsh in a 30 s one. Do this before adding content, or the new length reads as unfair.

## 4. Teach the new cadence on the first job
New players will press a weapon, see it greyed out for 4.4 s, and think the game is broken. Add a short first-job coach line for the frame recycle, heat, and the opposition's 6 s clock.
**Why:** the slow pacing is the biggest change you made, and it is also the least obvious one. A two-line hint saves the first impression.

## 5. Share a fight, and a daily job
The recorder already writes a fight down and plays it back. Put the seed and the crew's inputs in a link, so a fight can be watched by someone else. The same idea gives one seeded job everyone can play on the same day.
**Why:** it needs no server, uses code you already have, and gives players a reason to tell each other about the table. Nobody has raised this.

## 6. A rival crew that remembers you
One named crew that takes jobs you refuse, gains from your losses, and turns up as an extra hostile with their own intro line.
**Why:** the table has 9 encounters, 5 road dilemmas and 10 events. By week 4 the seams show. A rival adds variety without new art or rules — it reuses the existing frames and sim.

## 7. An ending, and a record that survives it
Decide what a wiped crew does now: a run-over screen, a final log, and a small record kept across runs (jobs done, weeks survived, best haul).
**Why:** the loop has no failure state to speak of. An ending makes the deadly rules mean something, and a record across runs is the cheapest reason to start again.

## 8. Site-specific events and intros
Each site gets two or three events and intros that only appear there — the dig has a collapse, the relay has a signal spike, the toll road has traffic.
**Why:** it makes travel and site choice matter after arrival, and it spreads the writing thin instead of adding a whole new system.

## 9. Sound with a spine
One low bed that follows the fight's heat, a sharper hit sound on a critical, and a pause in the bed during the finishing beat.
**Why:** the finished-hit beat already stops the camera. Silence around it would make the hit land harder than any new visual.

## 10. Touch and reduced-motion pass
Check the one-screen layout on a phone, make the rails reachable with a thumb, and honour the reduced-motion setting for camera push-ins and the beat.
**Why:** the design is one screen everywhere, but I have only ever looked at it at 1440×900 with a mouse.

### U71 — 2026-12-14 13:01 UTC
**User:**
all these mech look exact same. we need different chassis and arms and legs and cockpits and wepaons and livery

**Assistant reply:** _(No text reply — the turn ended with tool calls only. The Mech work was reported in the reply to U72.)_

### U72 — 2026-12-15 02:54 UTC
**User:**
we need a chef cooking in the middle of the cantina

**Assistant reply:**
The cantina now has a cook working a grill cart in the middle of the room.

**What the cook does** (in `src/world/legacy/cantina.js`, animated from `src/world/crawler.ts`):
- Stands in the middle aisle between the two long tables, facing the hatch, in a rust shirt, cream apron and tall chef hat.
- One hand stirs the pot on the cart; the other flicks a pan every few seconds and the food jumps.
- A burner flame flickers under the pan, steam puffs rise from the pot, and a lamp hangs over the cart so he is the best-lit figure in the room.
- The two tables moved apart to make room for him; the old static figure behind the far counter is gone. When the crawler is fed, the queue now stands beside his cart instead of the old counter.

**Also in this pass:** the earlier Mech request is done. Each of the six frames now has its own legs, arms, cockpit, weapon mount and paint job, set in `src/three/mechSpec.ts` and built by `src/three/walkerModel.ts` (see ![hangar](shots/mechs-wide.png)).

**Checked:**
- `tsc` clean, 221 tests pass, build green.
- I could not watch the cook inside the full app: the cloud browser drew too few frames per second, so the camera's one-second move into the cantina never finished. Instead I rendered the same cantina builder and its animation directly with the room camera. The screenshot below is that view: the cook is at the cart, with the pot, pan, steam and lamp. The screenshot is a direct room render, not the live in-app view.

![cantina chef](shots/cantina-chef.png)

Look at the cantina from the crawler to confirm the animation in the real view. Everything stays uncommitted.

### U73 — 2026-12-15 04:18 UTC
**User:**
finih doign these: Here are the next steps I would take, ranked. Nothing is started.

## 1. Make the fight clock run on real time, not on frames
The fight loop adds up the time between frames, but it caps each step. When the browser is slow, the fight clock falls behind the wall clock. I saw this in testing: the events set for 4 s and 12 s of fight time showed at 41 s and 76 s of real time on a slow machine.
**Why:** every system you just built — intros, events, beats, outro — is timed on this clock. Fix it and the whole pacing layer becomes predictable.

## 2. Give the mid-fight events one answerable choice
The mid-fight events (Tough Choice, Cascade Failure) currently resolve themselves and write a log line. Give each one a small choice (brace / duck / rush the salvage), with the current effect as the default when no choice is made.
**Why:** it turns the events from narration into play without adding a turn.

## 3. Balance the crew against the longer fight
With the slower opposition cadence (every 6 s) and the crew at 25 Structure, the Wreckers job is close to unwinnable and the Corpo Lance is a slog or a coin flip.
**Why:** the variety pass only matters if jobs are fair.

## 4. Teach the new cadence on the first job
The first job should show one short coach step for the three clocks: your weapon recycle (4.4 s + Heat), the opposition's 6 s clock, and your frame's 2.2 s recycle.
**Why:** the mechanics are now real-time and nobody explains them.

## 5. Share a fight, and a daily job
Put the seed and the crew inputs in a link so a friend can play the same fight. Add one seeded daily job: same seed and inputs for everyone on a given day, no server needed.
**Why:** turn a solo toy into something people compare.

## 6. A rival crew that remembers you
A named rival crew whose state lives in the campaign save: it takes refused jobs, gains from your losses and shows up as an extra hostile with its own intro line.
**Why:** it gives the world a memory and a reason to care about jobs.

## 7. An ending, and a record that survives it
Add a run-over screen (the crawler has gone down, or the crew is paid off) with a final log. Keep a small record across runs (best week, scrap earned, jobs done).
**Why:** the campaign has no end state at all right now.

## 8. Site-specific events and intros
Each site gets 2–3 events and intro lines that only appear there, keyed to its ruin, factory, relay or crater.
**Why:** sites become places, not just pay multipliers.

## 9. Sound with a spine
The sound is flat blips. Tie one low bed to the fight's heat, give the crit a sharper hit, keep a beat of silence during the finishing slow-motion.
**Why:** the finishing beat and the slow-motion are the drama; sound should carry them.

## 10. Touch and reduced-motion pass
The new camera push-ins and the slow-motion beat need `prefers-reduced-motion` alternatives. Check the HUD on a phone: thumb-sized rails, no sideways scroll.
**Why:** the last pass only checked desktop width.

**Assistant reply:**
All ten items are done and uncommitted. Checks: `tsc` clean, 251 unit tests pass (22 files), `npm run build` passes, and the dev server on port 3000 is shown in the Browser panel.

1. **Real-time fight clock** — The fight now uses real elapsed time, up to a 5 s cap, and pauses when the tab is hidden. The 6 s opposition clock keeps its remainder, so slow frames no longer stretch the fight. Tested with `npcTick`; in the browser the 4 s event arrived on time on the slow VM.
2. **Event choice** — Each event banner now has one answer button for 5 s of fight time (brace the collapse, duck the squall, kick the fire, and so on). No answer leaves the current effect. Rules and tests in `engine/events.ts`; clicked the answer button in the browser and checked the result line and offers.
3. **Crew balance** — Crew Structure is scaled by `CREW_GRIT = 1.8` (for example Brawler 25 → 45 SP). A fire-and-advance sim wins 37 of 45 fights across all encounters and 5 seeds; a test now guards this. Ran the sim and the new test.
4. **First-job coach** — The first job shows a short card: frame recycle, Heat venting, and the 6 s opposition clock. It leaves on the first shot or "Got it". Checked in the browser.
5. **Share link and daily job** — "Copy fight link" puts the seed and inputs in `#fight=…`; opening a link plays the fight in Replay. The job board has a daily job seeded from the UTC date for everyone. Checked the link round-trip in tests and opened a real link in the browser; saw the daily job card and rival line.
6. **Rival crew** — One seeded rival takes refused board offers, gains on losses, and turns up as an extra named hostile with a brief-card line and log entry. Checked on a real job brief in the browser (Ona Pike of Dust & Debt on the field).
7. **Ending and record** — Pilot death ends the run and shows a run-over screen with final log and record (crews, jobs won/lost, best week, best haul). The record is stored apart from the save and also shows on the start screen. Checked the run-over screen, record fold, and start-screen record in the browser.
8. **Site events and intros** — Each of the five sites has 2 events and 2 intros of its own. A site job always deals one of its own events first, and the brief shows its own intro cards only. Checked with tests and a Rust Chapel job in the browser.
9. **Sound spine** — Added a low bed driven by reactor heat, a sharper critical sound, and a duck of the bed on the finishing beat. I could not hear the audio in this environment, so this one is checked by typecheck and build only.
10. **Touch and reduced motion** — On narrow screens the header and opposition strip sit in the page flow above the rail; the rail is one column, controls are 44 px on touch, and the dead Feed button is hidden. Reduced motion skips the beat push-in, slow motion and camera drift, and turns off HUD animations. I checked the phone layout in the browser at 390×844 with touch emulation (screenshot `shots/phone-fight.png`) and measured no overflow or overlap; I did not try a real phone.

### U74 — 2026-12-15 04:53 UTC
**User:**
Review this batch of ten changes with fresh eyes and simplify anything over-built, then check the crew balance across all six frames and make sure each has a fair chance.

**Assistant reply:**
I reviewed the ten changes, cut the excess, and added a balance test for the six frames. All checks pass and nothing is committed.

**Simplified**
- Rival brief type is now a named `RivalIntro`; removed the inline dynamic import type in `scene.ts`.
- `answerEvent` uses the shared `Unit` type and no longer has the one-use `hostileBand` helper.
- `Play.tsx` has one `startBed()` helper for the fight bed (used by the clock and by unmute), and no `!` assertion in the event answer.
- `battle.ts` beat effect reuses the hit point vector for the sparks.
- Run-over label changed from "Crews lost" to "Crews played", because the record counts every crew that ended, not only dead pilots.
- CSS: merged the duplicate phone rules for the target strip. The event banner now hides the coach at every width, not only below 900 px, so they cannot overlap on mid-width screens.
- `App.tsx`: dropped a check for a rival that always exists in a saved campaign.

**Crew balance**
- New test `src/engine/balance.test.ts`: all six frames, all nine encounters, 9 seeds (81 fights per frame). The sim player holds the furthest band its longest gun reaches and fires on the job's mark first. It uses no abilities, gear or event answers.
- It requires each frame to win at least 60% of jobs, every frame to stay within 20 points of the best, and every frame to win at least one job of each kind.
- Change in `src/data/pregens.ts`: Structure is still scaled by 1.8, and now no crew frame starts under 46 SP (`CREW_SP_MIN`). The light printed frames (Gopher, Mantis, Magpie, Jackhammer) went from 25–32 to 46; Brawler is 46 and Atlas stays 54.
- Results of the test run (wins out of 81): Brawler 67 (83%), Magpie 63 (78%), Jackhammer 63 (78%), Atlas 62 (77%), Gopher 59 (73%), Mantis 57 (70%). Every frame also wins at least one job of every kind, including Corpo Lance and Breaker Yard. Earlier, with the lower Structure, the light frames won about half their jobs.

**Checks**
- `tsc --noEmit` clean, 254 tests pass in 23 files (the new balance test is in that count), `npm run build` passes.
- The dev server still boots the fight screen with no error overlay after the edits.
- I did not look at the phone layout again after the CSS cleanup, and I did not play a live fight with the new Structure numbers; the balance result comes from the sim test only.

### U75 — 2026-12-15 06:31 UTC
**User:**
Look over the whole conversation and the play table as it stands now, list the most valuable next follow-up ideas (including ones nobody has mentioned), each with why it is worth doing, ranked by value, and do not start on any of them.

**Assistant reply:**
Here is the ranked list. I did not start on any of them.

1. **Listen to the sound bed in a real browser, including on a phone.**
   Why: no one has heard the fight sounds yet. They were only checked by the type check and the build. A silent bed or a sound that does not start on iPhone would take away a whole layer of the game. Size: small.

2. **Run the crew balance check inside the real fight.**
   Why: the balance test bot never uses Pilot abilities, mounted gear, event answers, or the rival's extra foe. So a frame can look fair in the test and still be weak in play. The salvager wins only 1 of 9 fights against the Corpo Lance encounter today. Size: medium.

3. **Add fight keys on the keyboard.**
   Why: the crawler already uses keys 1–4 and Escape, but the fight needs the mouse for every shot, move, and event answer. Keys for weapons, Advance, Fall back, the event answer, and Pause make the fight faster and usable without a mouse. Size: small.

4. **Give the rival a stake.**
   Why: right now the rival is only one more hostile every six jobs. Driving it off or losing to it changes nothing the player can see. A small reward, a standing change, or a record line would make the rivalry matter. Size: small to medium.

5. **Give the daily job a site and a mark in the record.**
   Why: the daily job has no site, so it gets no site intro and no site events. It is plainer than a board job. A site and a "played today" mark give a reason to come back each day. Size: small.

6. **Keep a record for each of the six frames.**
   Why: the record tracks crews, wins, losses, best week, and best haul across all runs. It does not track which frame did what. A per-frame line (best week, jobs won) gives each frame its own goal and shows its fair chance. Size: small.

7. **Make the event answer easier to catch.**
   Why: the answer button lives for 5 seconds while the fight keeps running. On a phone, or for a slow reader, it is easy to miss. A longer window, a key for it, or a pause of its timer while the game is paused would help. Size: small.

8. **Mark the brief card and the result card as dialogs.**
   Why: both cover the screen, but a screen reader and a keyboard do not know they are open. Tab can still reach controls behind them. Size: small.

9. **Make repeat drives shorter.**
   Why: every job starts with 24 to 45 seconds of driving and one road choice. The first time it is good. The tenth time it delays the fight. A shorter drive on repeat, or more road choices, keeps the drive worth watching. Size: medium.

10. **Let the player pick from more frames when a run ends, or see the frame cards again.**
    Why: the six frames are chosen once at the start screen. When a crew dies, the run-over screen only offers "Start a new crew". Showing the record by frame and the role of each frame there would help the player pick a fresh frame. Size: small. This pairs well with idea 6.

### U76 — 2026-12-15 08:17 UTC
**User:**
akk of these are great but we need stickmen foudn at Here is the list of agent skills for stick-figure fight animations. "Violent" here means cartoon fighting: punches, kicks, slams and K.O.s, with no gore.

**Best pick: Stickman Video Skill (sg9215)**
- It has a ready-made demo called "The Challenger" (24.5 s): a fight scene with run, jump, punch, kick, camera shake, impact hits, a fall and a get-up.
- It has 20+ actions, a 10-segment jointed stickman, 11 scene styles and camera moves.
- Demo: https://github.com/sg9215/stickman-video-skill/blob/main/demo/video.mp4
- Code: https://github.com/sg9215/stickman-video-skill

**Other related skills**
1. **Stickman Shorts (himanshuxoox)** — the most violent fights. RED vs BLUE anime battles with dash combos, uppercut launch, air combo, ground slam with a crater, wall splats, beam clash and K.O. Run `python -m stick.fight`. No demo video is in the repo, so you must run it to see it.
   https://github.com/himanshuxoox/stickman-shorts
2. **Stickman Video (vargHQ/skills)** — a "stick fight" format: three exchanges, hit sounds, a reversal and a winner pose.
   https://github.com/vargHQ/skills/blob/main/stickman-video/SKILL.md
3. **Stickman MCP (vallahrich)** — a local tool server with `punch`, `kick`, `dodge`, `fall-get-up` and 100+ other actions, plus a live motion gallery.
   https://github.com/vallahrich/stickman-mcp
4. **Stickman Kino (dsauce)** — four agent skills that make full stickman films locally. Its demo "Chorus" has a night-kitchen standoff.
   https://github.com/dsauce/stickman-kino
5. **Stickman Video Director (kaomei)** — 18 narrated styles. A combat style is only planned, not released yet.
   https://github.com/kaomei/stickman-video-director
6. **Stickman Animation Skill (4mJ0k3r)** — a clean jointed rig with impact effects. Its examples are mild (wave, chase, trip).
   https://github.com/4mJ0k3r/animation-skill
7. **Stick Motion (cafermutluozkan)** — a browser stick figure rig for walks, jumps and poses. No fight moves.
   https://github.com/cafermutluozkan/stick-motion

The full list is in the document beside the chat. I added two buttons: one opens the "Challenger" fight demo, the other opens the most violent skill, Stickman Shorts.

I could not play the video inside the chat or check its frames myself. The demo description comes from the project's README. I also could not run any of the skills, because your computer is not reachable this turn.

**Assistant reply:**
The fight screen now shows stick-figure fighters, with the same HUD over the top. I took the rig, poses and strike timing from two of the skills you listed: **Stickman Shorts** (the fight-heavy one) and **Stickman Video Skill** (the "Challenger" one).

What the fight does now:
- The crew is a teal stick figure; the opposition is orange. On-foot pilots are smaller stick figures.
- A shot at Close or Medium range becomes a dash, punch or kick with speed afterimages, sparks, a shockwave and a dust puff.
- A shot across the far bands uses a braced pose with a tracer and impact spark.
- A wrecked unit tumbles back, lands with dust, and lies on the ground. A shut-down frame slumps on bent knees.
- Cover, bad ground, burning ground and the target ring sit on the same field. The sky now follows the week's light and weather, and Floodlights lift a night fight.
- On a phone, the camera frames your frame and your target. On a wide screen it frames the whole field.
- Reduced-motion mode turns off shake, zoom, speed lines and slow motion.

Changed files: new [stickRig.ts](src/world/stickRig.ts) and [stickBattle.ts](src/world/stickBattle.ts); [World.tsx](src/ui/World.tsx) uses the new battle view; [Play.tsx](src/ui/Play.tsx) passes the sky and lamps. All changes are uncommitted.

Checked: `npm run build` passed, and the world plus recorder tests passed (16 tests). In the browser I saw the idle view, a melee strike, a ranged shot, a K.O. landing on desktop (1280×860), and the fight on a phone size (390×844) with no page errors. I did not see a critical/finish beat in a live test, and I did not view the replay screen with the new battle view.

Screens:
- [Fight screen](shots/stick-battle.png)
- [Strike with afterimage](shots/stick-strike.png)
- [Phone view](shots/stick-phone-idle.png)
- [K.O. on the ground](shots/stick-ko2-c.png)

### U77 — 2026-12-15 08:52 UTC
**User:**
you fucking iidot replaced mecha with stickmen. we needed the smae humanids not the giant ones.

**Assistant reply:**
I am sorry. I misread "stickmen" and replaced the mechs. That is reverted now.

What changed:
- The mechs are back as the same 3D walkers. [World.tsx](src/ui/World.tsx) uses the 3D battlefield again, and the 2D stick-figure battle file is deleted.
- Stick figures now apply only to humanoid units on foot, such as Wastelander, Trooper, Waster Mob, Missile Squad and Flak Team. They stand at human scale next to the mechs.
- Those stick figures stand in a guard pose and breathe, raise their weapon pose when they fire, flinch when hit, and lie flat when they go down.
- Mechs are untouched. Creatures keep their old figure.

Checked: `npm run build` passed, and the world plus recorder tests passed (16 tests). In the browser, with a test scene containing a Wastelander and a Trooper, I saw the 3D mechs next to the standing stick figures, and a stick figure lying down after a hit.

Screens:
- [Mechs with stick-figure humans](shots/pilots-alive.png)
- [After the hit](shots/pilots-shot.png)

All changes stay uncommitted.

### U78 — 2026-12-17 10:03 UTC
**User:**
Review the stick-figure humanoid change in src/world/battle.ts and src/world/stickRig.ts with fresh eyes. Simplify the rig and battle wiring, cut unused poses or helpers, and keep only what the pilot figures need.

**Assistant reply:**
I reviewed and trimmed both files. The change stays uncommitted.

In [stickRig.ts](src/world/stickRig.ts):
- I kept only the five poses the pilot figures use: `stance`, `fire`, `hurt`, `down` and `slump`. I cut the other 18 poses.
- I removed unused helpers: `ease`, `lerpPose`, `withWalk`, the strike move table and timings, and the unused exported constants and types.
- The file is now 160 lines, down from about 220.

In [battle.ts](src/world/battle.ts):
- I removed the `actMove` field and the pose-name type. A pilot now has one fire timer, so the fire pose is picked directly.
- I removed the extra wrapper group around the stick sprite. The sprite is the body directly.
- I moved the shadow update so both stick and 3D figures share one line.
- Size values and drawing are the same as before, so the figures should look the same.

Checked: `tsc --noEmit`, `npm run build` and the `src/world` tests (12 tests) all passed. The dev server was down after a VM reset, so I reinstalled packages and started it again on port 3000. I did not view the figures in the browser after this cleanup.

### U79 — 2026-12-17 10:20 UTC
**User:**
Test the stick-figure humanoids in a real encounter that has pilot enemies like Wastelander and Trooper, not only a made-up fixture. Check the standing pose, their firing pose, flinch when hit and lying down when destroyed, and keep the changes uncommitted.

**Assistant reply:**
Tested the stick-figure pilots in a real **Wreckers** encounter (seed 1019) through the normal game flow: Setup → Brawler → Crawler → Deploy → Wreckers. The enemies were Mirrorball A, Wastelander B and Trooper C. No page errors occurred.

- **Standing**: both pilots showed the upright guard pose with arms up.
- **Firing**: Wastelander fired its Improvised Weapons volley and showed the braced, arm-forward firing pose.
- **Flinch**: Trooper took a Ramming hit (8 → 2 HP) and showed the leaning, arms-out hurt pose.
- **Lying down**: Trooper went to 0/8 HP and DOWN, and its figure lay flat on the ground. An earlier Wreckers run also put Wastelander down at 0/4 HP. In this last run the hold-out clock ended the job while Wastelander was still at 3/4 HP.

The real test showed three bugs, which I fixed:

- Pilots and creatures on bad ground lost SP instead of HP, so they died at full HP. They now lose HP and go down only at 0 HP.
- A pilot at 0 HP went through the Mech critical table. It now goes straight to DOWN at 0 HP.
- The first enemy pilot hid behind your Mech, and downed pilots fell behind the HUD rail. Opponents now stand clear of your lane, the camera sits lower, and the down pose fits inside its sprite.

Screenshots: [stand](shots/real-wreckers-stand.png), [fire](shots/real-wreckers-fire.png), [flinch](shots/real-wreckers-flinch.png), [Trooper down](shots/real-wreckers-down-trooper.png).

Checks: `npx tsc --noEmit` passed, `npm run build` passed, full `npx vitest run` passed (254 tests). I checked the poses in still screenshots, not video, and all changes stay uncommitted.

### U80 — 2026-12-17 11:21 UTC
**User:**
Humanoid NPCs with 0 SP show as destroyed at full HP when they stand on bad ground, because the hazard tick subtracts SP from every unit. Make Pilots and creatures lose HP from hazards instead, and add a small test.

**Assistant reply:**
The hazard tick in `src/engine/realtime.ts` now takes HP from Pilots and creatures instead of SP. A Pilot at 0 SP stays up at full HP, and only goes down at 0 HP. Mechs still lose SP.

I added one test in `src/engine/terrain.test.ts`: a Pilot enemy with 0 SP and 4 HP loses 2 HP and stays alive, while a 1 HP creature drops to 0 HP and is destroyed.

Checks: `npx tsc --noEmit` passed, and `src/engine/terrain.test.ts` plus `src/engine/tempo.test.ts` passed (14 tests). Changes are uncommitted.

### U81 — 2026-12-21 07:17 UTC
**User:**
Record short clips of the Wreckers fight so the firing, flinch and down poses are checked in motion, not just in still screenshots.

**Assistant reply:**
I recorded three short clips in a real Wreckers fight (seed 1019, Brawler). I slowed battle time so the short poses stay readable in motion. The clips show the canvas only, with no HUD.

- [Firing clip](shots/wreckers-firing.webm): Wastelander stands guard, a tracer fires, and it holds the braced, arm-forward firing pose. See frames in [firing sheet](shots/focus-sheet-firing.jpg).
- [Flinch clip](shots/wreckers-flinch.webm): Trooper stands guard, takes a Ramming hit (down to 1/8 HP), and shows the leaning, arms-out hurt pose. See [flinch sheet](shots/focus-sheet-flinch.jpg).
- [Down clip](shots/wreckers-down.webm): Wastelander already lies flat at left. Trooper stands guard, takes a Needle hit, and drops flat on the ground. See [down sheet](shots/focus-sheet-down.jpg).

I checked the poses by sampling frames from each clip. The video files play at full frame rate, but my sampled contact sheets show only about 8 frames per clip. No page errors occurred. No code changed, and all changes stay uncommitted.

### U82 — 2026-12-21 07:42 UTC
**User:**
Retake the Wreckers shot where both Wastelander and Trooper are down, with no close-up camera beat covering the field, so both lying figures show clearly above the HUD rail.

**Assistant reply:**
I retook the shot during a live Wreckers fight with Brawler, seed 1019. Both Wastelander (0/4 HP) and Trooper (0/8 HP) show DOWN in the HUD, and both orange figures lie flat in the open field above the HUD rail. No close-up camera beat or overlay card covers the field.

![Both pilots down in Wreckers](shots/real-wreckers-both-down.png)

I checked the saved image directly. The changes stay uncommitted.

### U83 — 2026-12-23 14:23 UTC
**User:**
k pusha all work

**Assistant reply:**
I committed all the work and pushed it.

- Commit `11eba63` has all changes: 29 changed files and 31 new files. The `shots/` folder stays ignored.
- I pushed the branch to `salvage-union-play-table`. GitHub says this repo moved to `teretzdev/salvage-union-play-table`.
- Checks passed before the commit: type check was clean and all 255 tests passed.
- The working tree is clean now.

### U84 — 2026-12-23 16:07 UTC
**User:**
You are handing this chat's work to a separate build chat. That chat will merge every "WS - ..." and "1 - ..." chat into ONE game. Do not write a long answer. Do not paste file contents. Reply with the template below and nothing else.

First, make your work and this conversation reachable:
- Export this full conversation (all user messages, all assistant replies, and the important tool results and decisions) as one file. Use Markdown, JSON, text, or PDF. Include the whole chat from the first message to this reply.
- Commit and push all files this chat made (code, docs, design data, images, audio, models) AND the conversation export to GitHub. Give the repo, branch, commit, and the key folder paths.
- If you cannot push, upload the files and the conversation export to Google Drive and give the folder link.
- Use links that open without a login (public repo, or Drive "anyone with the link").
- If something exists only in your local workspace and you cannot put it on GitHub or Drive, write "LOCAL ONLY" and name the exact local path.

Then reply in exactly this format (500 words max):

CHAT: <full chat title>
THREAD: <thread id, if you know it>
ONE LINE: <what this chat is about>
STATUS: <design only | prototype | working build | assets only | research>

CONVERSATION EXPORT:
- Link: <GitHub or Drive link to the full chat file>
- Format: <md | json | txt | pdf>
- Covers: <first message date/time to now, or the gap if partial>
- Includes attachments or tool output? <yes/no>

WHAT THIS CHAT MADE (3 bullets max)
-

MUST-KEEP (names, ideas, numbers, rules, or look that the merged game must keep)
-

KEY DATA (mechanics, formulas, content lists, or design values worth copying)
-

ASSETS (for each: type, name, where it is, a picture of it, and its licence if known)
- GitHub: <repo @ branch, commit, key paths>
- Drive: <folder or file links>
- Style notes (palette, size, format, sound):

HOW TO RUN OR BUILD (exact commands; or "not code")
-

WHAT TO PULL INTO THE MERGED GAME (what you want the build chat to take from your links)
-

GAPS / RISKS (broken, unfinished, private, out of date, or "LOCAL ONLY")
-

If this chat is only a plan and the code lives in another repo or chat, name that repo, branch, and commit.

**Assistant reply:**
CHAT: Salvage Union real-time play table
THREAD: ff48ccf4c9d8c66205049c35
ONE LINE: A real-time Salvage Union crawler hub and 3D battle game in React, with a pure, tested rules engine.
STATUS: working build

CONVERSATION EXPORT:
- Link: https://github.com/teretzdev/salvage-union-play-table/blob/salvage-union-play-table/handoff/conversation.md
- Format: md
- Covers: 2026-12-03 08:58 UTC to 2026-12-23 (this handoff). All user messages are verbatim. Assistant turns are condensed to their final answers and decisions.
- Includes attachments or tool output? yes (key facts and results; Wreckers stills and clips in `handoff/assets/`)

WHAT THIS CHAT MADE (3 bullets max)
- A React + Vite + Three.js play table: one full-screen 3D scene per view, HUD overlaid, no turn-based stops.
- A pure, seeded rules engine in `src/engine/` (React-free, unit-tested) for Salvage Union quickstart v1.5 rules.
- A campaign layer: crawler hub, job board, travel, fights, downtime spend, replay, share link, daily job.

MUST-KEEP (names, ideas, numbers, rules, or look that the merged game must keep)
- OGL 1.0b only. Keep the "Powered by Salvage · OGL 1.0b" notice and the footer in `src/App.tsx`. No Leyline art or logos.
- No turn-based play. Rolls resolve inside the live loop. Full-screen moving scene, UI as overlay only, one screen per view, and mobile hides non-essential UI.
- Mechs stay 3D walkers. Stick figures are only for humanoid pilots and creatures.

KEY DATA (mechanics, formulas, content lists, or design values worth copying)
- Opposition acts every 6 s. Weapon cooldown is 4400 + Heat x 600 ms. Frame recycle is 2200 ms. Tick is 100 ms. Heat vents at 4/s. Push adds +2 Heat.
- 6 pregens, 9–10 encounters, 5 road choices, 10 events, 10 NPC profiles, 6 sites, 10 world NPCs, about 45 gear items.
- Engine modules: core, combat, scene, realtime, terrain, pacing, missions, campaign, recorder, record, share, travel, road, events, drama, framing, rival, daily, each with tests.

ASSETS (for each: type, name, where it is, a picture of it, and its licence if known)
- GitHub: repo `teretzdev/salvage-union-play-table`, branch `salvage-union-play-table`, commit `94642e4`. Code in `src/`, assets in `handoff/assets/`, export in `handoff/conversation.md`.
- Drive: none.
- Style notes: wasteland rust palette, orange pilots, 3D scene with overlaid HUD; Wreckers stills (PNG) and clips (webm) in `handoff/assets/`; sound is code-generated (WebAudio). All in-game art is code-generated.
- `shots/` (about 150 MB) and `reference/` are LOCAL ONLY under `/workspace/chats/ff48ccf4c9d8c66205049c35/`.

HOW TO RUN OR BUILD (exact commands; or "not code")
- `npm ci`, then `npm run dev` (port 3000), `npm test`, `npm run build`. Build output: `dist/`.

WHAT TO PULL INTO THE MERGED GAME (what you want the build chat to take from your links)
- `src/engine/` with its tests, `src/ui/` views, `src/world/` scenes, `src/three/` walker model, `src/data/` content, and `handoff/assets/` for reference.

GAPS / RISKS (broken, unfinished, private, out of date, or "LOCAL ONLY")
- Single-player only. Cover is a per-band shield, not line of sight. Travel and stick pilots are newer than `GAPS.md`.
- `deploy/` is committed but not deployed. Stick rig pose angles come from Stickman Shorts on GitHub; check its licence.
- LOCAL ONLY: `shots/`, `reference/`.

### U85 — 2026-12-23 16:20 UTC
**User:**
Please prepare a concise handoff summary so I can integrate the work from this session into my main game project. Keep your response under 500 words, do not paste raw file contents, and follow the exact template below.
First, please help ensure the project files and session notes are saved and accessible:
• Save a clean summary or log of our session (including key decisions, outputs, and tool results) as a single Markdown, JSON, or text file.
• If you have Git access in this workspace, commit and push the generated project files (code, docs, data, assets) and the session log to our GitHub repository, and note the repo, branch, commit hash, and folder paths.
• If Git is unavailable, let me know which files are saved in the local workspace and provide their exact paths so I can upload them manually.
Reply using only this format:
CHAT: 
THREAD: <thread id, if available>
ONE LINE: 
STATUS: <design only | prototype | working build | assets only | research>
CONVERSATION EXPORT:
• File / Link: <repo path, link, or local file path>
• Format: <md | json | txt | pdf>
• Covers: <start time to current time, or note if partial>
• Includes tool outputs? <yes/no>
WHAT THIS CHAT MADE (3 bullets max)
• MUST-KEEP: <core names, rules, numbers, or visual style to preserve>
• KEY DATA: <mechanics, formulas, lists, or design values to reuse>
• ASSETS: <type, name, location, visual description, and license if known>
	• GitHub: <repo @ branch, commit, key paths, or "none">
	• Local / Other: 
	• Style notes: <palette, dimensions, format, audio specs>
HOW TO RUN OR BUILD:

**Assistant reply:**
CHAT: Salvage Union real-time play table
THREAD: ff48ccf4c9d8c66205049c35
ONE LINE: A real-time Salvage Union crawler hub and 3D battle game in React, with a pure, tested rules engine.
STATUS: working build
CONVERSATION EXPORT:
• File / Link: https://github.com/teretzdev/salvage-union-play-table/blob/salvage-union-play-table/handoff/conversation.md
• Format: md
• Covers: 2026-12-03 08:58 UTC to 2026-12-23 (this handoff). All user messages are verbatim. Assistant turns are condensed to their final answers and decisions.
• Includes tool outputs? yes (key facts and results; Wreckers stills and clips in `handoff/assets/`)
WHAT THIS CHAT MADE (3 bullets max)
• MUST-KEEP: OGL 1.0b only. Keep the `src/App.tsx` attribution footer and "Powered by Salvage · OGL 1.0b". No Leyline art or logos. No turn-based play. Rolls resolve without stopping the loop. One screen everywhere with a full-screen moving background; most UI stays hidden until it is an obvious choice. Mechs stay 3D walkers. Stick figures are only for pilots and creatures, with poses `stance`, `fire`, `hurt`, `down`, `slump`. Real-time timings: opposition acts every 6 s, weapon cooldown is `4400 + heat*600` ms, frame recycle is 2200 ms, tick is 100 ms. Pilots and creatures lose HP from hazards; Mechs lose SP. A non-mech at 0 HP goes down directly, with no Mech critical table.
• KEY DATA: Engine in `src/engine/` is pure, seeded and React-free. It covers fire, vent, Push, on-foot Move/Hide/Hack/Repair, Reactor Overdrive, abilities, modules and systems, weapon traits, cover and bad ground. Campaign: crawler sheet, scrap by Tech Level, downtime spend, jobs, travel countdown with one road choice, intros, events and outros with effects, rival crew, daily job, share link, run-over record. Wreckers seed 1019: Mirrorball A 47 SP, Wastelander B 4 HP, Trooper C 8 HP; hold-out 6 activations. Brawler: 30mm Autocannon 5 SP, Needle Missile Pod 3 SP, Ramming 1 SP. Checks passed: `npx tsc --noEmit`, `npm run build`, `npx vitest run` (255 tests in 23 files).
• ASSETS: GitHub: `teretzdev/salvage-union-play-table` @ `salvage-union-play-table`, commit `94642e4`. Key paths: `src/`, `handoff/conversation.md`, `handoff/assets/`, `deploy/`, `vendor/`, `files/`. Stills: `real-wreckers-both-down.png`, `real-wreckers-stand.png`, `-fire.png`, `-flinch.png`, `-down-trooper.png` (Wreckers fight with orange stick pilots, HUD rail over the field). Clips: `wreckers-firing.webm`, `wreckers-flinch.webm`, `wreckers-down.webm`. Frame sheets: `focus-sheet-*.jpg`. Full `shots/` folder (about 150 MB) and `reference/` are LOCAL ONLY under `/workspace/chats/ff48ccf4c9d8c66205049c35/`.
	• GitHub: repo `teretzdev/salvage-union-play-table` @ branch `salvage-union-play-table`, commits `94642e4` (handoff files) and `11eba63` (game code). Working tree is clean.
	• Local / Other: none needed; all handoff files are pushed.
	• Style notes: wasteland rust and dusty tan palette with orange pilots; 3D scene with overlaid HUD; clips are webm, 30 fps, about 10–15 KB each; sound is generated in code; all in-game visuals are code-made. Stick rig angles come from Stickman Shorts on GitHub; check its licence.
HOW TO RUN OR BUILD: `npm ci`, then `npm run dev` (port 3000), `npm test`, `npm run build`. Build output goes to `dist/`; the build also copies `files/`.

### U86 — 2026-12-23 17:25 UTC
**User:**
The handoff export condenses the assistant turns instead of covering the full chat. Replace handoff/conversation.md with a complete log that includes every user message, every assistant reply and the key tool results from this chat, then commit and push it to the same branch.

**Assistant reply:** _(This closing message of the thread. It reports the new complete log, the remaining verbatim gaps, the commit and the push.)_

## Key tool results

Concrete results observed in the chat (test counts, builds, commits, links):

| When (UTC) | What was run | Result |
| --- | --- | --- |
| 2026-12-03 09:08 | engine tests, `tsc`, `vite build` | 17 tests passed, typecheck clean, build ok (183 kB JS); a miss bug was caught and fixed in `computeDamage` |
| 2026-12-03 18:21 | Thresher / Mirrorball trait fix | 26/26 tests (9 new); typed play-through results recorded in U05 reply |
| 2026-12-03 18:30 | campaign layer | 44 tests (27 engine + 17 campaign); `localStorage` key `salvage-union:crawler:v1` |
| 2026-12-03 19:07 | instruments reskin | 44 tests; `tsc` clean |
| 2026-12-03 23:34 | realtime tests | 63/63 tests in 3 files |
| 2026-12-04 00:08 | pacing helpers + tests | 78/78 tests in 4 files; `vite build` clean |
| 2026-12-04 02:40 | 11 follow-ups | 125 tests in 7 files; `vite build` clean |
| 2026-12-04 05:20 | replay loop + cuts | 125/125 tests in 7 files |
| 2026-12-10 21:34 | job board, sites, standing | 134 tests; commit `c8f9c73` |
| 2026-12-10 21:51 | board cleanup | 129 tests; `vite build` ok |
| 2026-12-10 22:22 | crawler hub + popups | 129 tests; 0 horizontal scroll at 390 px |
| 2026-12-12 01:00 | GitHub sync | commits `b224828`, `238d954`; origin `teretzdev/union-walker` |
| 2026-12-12 01:29 | push branch | branch `salvage-union-play-table`, commit `238d954`; `main` at `4319d89` (reply ref `ED0F6421-41EE-4894-A377-CE2153EB24AD.9`) |
| 2026-12-12 00:46 | Display quality levels | 158 tests; `src/world/quality.ts` (Ultra-low / Low / High / GPU) |
| 2026-12-13 07:16 | merge walker repo | both branches at `2cecca3`; files `vendor/walker-src/`, `vendor/three` |
| 2026-12-23 14:23 | commit + push all work | commit `11eba63` (29 changed, 31 new files); 255 tests in 23 files; `npx tsc --noEmit` clean; pushed to `salvage-union-play-table`; repo moved to `teretzdev/salvage-union-play-table` |
| 2026-12-23 16:07 | handoff export | files `handoff/conversation.md`, `handoff/assets/*`; commit `94642e4`; raw URLs returned HTTP 200 |
| 2026-12-23 17:25 | this complete log | rebuilt `handoff/conversation.md` from the history reader; see the commit that adds it |

Key tool-result details seen in the chat:

- Quickstart PDF: 7,762,990 bytes, PDF 1.7, 57 pages, real text layer of 159,127 characters; extracted with PyMuPDF; Drive file id `1C74-kC_HwJhH5ioMk3wmh-7uh5hVNpVA`.
- Zip from filebin: HTTP 200 after a one-click interstitial, 497 KB, three.js r186 project, `mechBody()` in `src/mechbay.js`.
- Wreckers verification (seed 1019, Brawler): stills `real-wreckers-stand/fire/flinch/down-trooper/both-down.png`; clips `wreckers-firing/flinch/down.webm` recorded with `canvas.captureStream(30)` + `MediaRecorder`; contact sheets `focus-sheet-*.jpg`.
- Wreckers roster: Mirrorball A 47 SP Long; Wastelander B 4 HP Close; Trooper C 8 HP Close; hold-out 6 enemy activations. Brawler weapons: 30mm Autocannon 5 SP Medium, Needle Missile Pod 3 SP Long (Guided, Targeter, Area Effect(1), 1 EP), Ramming/Improvised 1 SP Close.
- Timings in `src/engine/pacing.ts`: tick 100 ms, `NPC_EVERY = 6` s, `FRAME_RECYCLE = 2200` ms, `cooldownFor(heat) = 4400 + heat * 600` ms, `REBOOT_SECONDS = 3.2` s.
- Playwright notes: `page.screenshot` hangs on the animated canvas; webm from MediaRecorder reports `duration = Infinity`; click animated overlays with `el.click()` in `page.evaluate`.
- Repo state after `94642e4`: branch `salvage-union-play-table` on `teretzdev/salvage-union-play-table`, clean tree; raw export URL and asset URL both returned 200.

---
## 2. Assistant replies and outcomes (condensed by phase)

1. **Plan and licence.** Found the official Salvage Union SRD and the user's Drive PDF `Salvage Union BETA Quickstart Digital Final v1.5.pdf` (7.76 MB; file id `1C74-kC_HwJhH5ioMk3wmh-7uh5hVNpVA`). Licence check: OGL 1.0b keeps attribution in the game footer; no Leyline artwork or logos. Plan chosen: React, pure seedable rules engine, no backend, state in page + localStorage, code-generated graphics and audio.
2. **Engine and fights.** Built `src/engine/` (pure, React-free, seeded PRNG, unit tests). Fixed Thresher Heavily Armoured and Mirrorball shield dome effects with tests. Replaced the turn-based screen with a real-time adapter and interval loop ("no turn based; all rolls occur without pausing the loop").
3. **Campaign layer.** Persistent crawler sheet, scrap bank by Tech Level, mounted systems and modules, save/load across refresh, downtime as a spend step. Added mission/job board, sites, standing, replay log picker and in-app replay.
4. **Look and feel.** Moved to one full-screen animated 3D background with UI overlaid everywhere ("full video bg with the ui overlaid only, not another panel, all one screen everywhere"); UI hides to only obvious choices per view. Kept the walkers and mechs 3D; added weather and night with floodlights/scanners. Added display settings (Ultra-low, Low, High, GPU) for slow town loads.
5. **Content pass.** Many more intros, outros, enemies, events (each with a fight effect), site-specific events, rival crew, daily job, share link, run-over ending with record across runs, sound spine, first-job coach. Jobs now include real-time travel countdown in a full-screen moving scene, with one road choice that changes the next fight. Hangar start screen: full hangar of Mechs, hover highlights a stall, click steps in and powers up, confirm or step back.
6. **Mech bay and variety.** Mech bay room shows the player's own Mech with mounted gear, camera pulled back to centre it on wide and tall screens. Different chassis, arms, legs, cockpits, weapons and livery per Mech.
7. **Pacing and drama.** Fights stretched so intros, mid-fight events and outros show (opposition activates every 6 s, weapon recycle 4.4 s + heat, frame recycle 2.2 s). Added camera move and slow-motion beat on the finishing hit and critical hit. Ten follow-up changes built: real-time fight clock, answerable mid-fight events, crew balance across all six frames, first-job coaching, share link + daily job, rival crew, ending + record, site events/intros, sound spine, touch and reduced-motion pass.
8. **Stick pilots.** First stick rig replaced the Mechs by mistake; fixed so stick figures are only for humanoid pilots (`kind: 'pilot'`, also `kind: 'creature'`), Mechs stay 3D walkers. Rig ported from Stickman Shorts (`github.com/himanshuxoox/stickman-shorts`, `stick/rig.py` and `POSES` in `stick/fight.py`) and cut to the five poses the field uses: `stance`, `fire`, `hurt`, `down`, `slump`. Battle wiring uses `fireUntil` / `hurtUntil` timers; down pose at scale 0.8; NPC lane offset `2.5 + i * 3.5`.
9. **Real Wreckers testing.** Played real Wreckers fights (Brawler frame, seed 1019) through the normal UI. Fixed hazards: non-mech units lose HP (destroyed at `hp <= 0`), Mechs still lose SP. Fixed `acceptRoll` / `rollCritical` so a non-mech at 0 HP goes down directly (`${name} is down.`) with no Mech crit table, keeping the RNG draw to preserve the stream. Captured stills and three short clips (firing, flinch, down) and retook the both-down still without the camera beat.
10. **Push.** Committed everything as `11eba63` and pushed `HEAD:salvage-union-play-table` to origin. GitHub reports the repo moved to `teretzdev/salvage-union-play-table`. Later added this handoff export and assets.

---

## 3. Decisions and facts worth keeping

### Product and constraints
- OGL 1.0b only. Attribution footer in `src/App.tsx`; rail shows "Powered by Salvage · OGL 1.0b". No Leyline artwork or logos.
- Rules engine pure and React-free in `src/engine/`, seedable PRNG, unit-tested. No backend; state in page + localStorage; graphics and audio are code-generated.
- Design rules from the user: no turn-based play; full-screen animated scene with UI overlaid only (no extra panels); all views one screen; most UI invisible until it is an obvious choice.
- Mechs are 3D walkers. Stick figures are only for humanoid pilots and creatures.

### Numbers and timings
- Opposition activations: every 6 s (`NPC_EVERY = 6` in `src/engine/pacing.ts`). Simulation tick: 100 ms.
- Frame recycle after any shot: 2200 ms (`FRAME_RECYCLE`). Weapon cooldown: `4400 + heat * 600` ms (`cooldownFor`). Reactor Overdrive (extra action) skips one recycle.
- Pose timers in `src/world/battle.ts`: `fireUntil = clock + 0.3`, `hurtUntil = clock + 0.38` (virtual seconds). Beat camera overrides drift while `beatLeft > 0`.
- Slow-motion capture trick: `SLOW = 0.12` virtual rAF timestamps installed after the camera settles; clips recorded with `canvas.captureStream(30)` + `MediaRecorder` at 1,600,000 bps.
- Wreckers seed 1019 roster: Mirrorball A 47 SP Long; Wastelander B 4 HP Close; Trooper C 8 HP Close. Hold-out objective: 6 enemy activations.
- Brawler weapons: 30mm Autocannon 5 SP Medium (cooldown 4400 ms); Needle Missile Pod 3 SP Long, Guided + Targeter + Area Effect(1) + 1 EP (one hit downs Trooper 8 HP and Wastelander 4 HP); Ramming/Improvised 1 SP Close.
- Crew has 25 Structure. Content at time of writing: 6 pregens, 9–10 encounters, 5 road dilemmas, 10 events, 10 NPC profiles, 6 sites, 10 world NPCs, ~45 gear items (quickstart subset).
- Validation: `npx tsc --noEmit` passed; `npm run build` passed; `npx vitest run` → 23 test files, 255 tests passed.

### Engine and UI structure
- `src/engine/` — `core.ts`, `combat.ts`, `scene.ts`, `realtime.ts`, `terrain.ts`, `pacing.ts`, `missions.ts`, `campaign.ts`, `recorder.ts`, `record.ts`, `share.ts`, `travel.ts`, `road.ts`, `events.ts`, `drama.ts`, `framing.ts`, `rival.ts`, `daily.ts`, each with a `.test.ts` (plus `abilities`, `balance`, `engine`, `foot`, `objectives`, `tempo`, `damage` tests).
- `src/data/` — `catalogue.ts`, `events.ts`, `frames.ts`, `npcs.ts`, `pregens.ts`, `road.ts`, `world.ts`.
- `src/ui/` — `Play.tsx` (real-time stage, HUD rail, event/roll/beat overlays, brief card, coach), `Setup.tsx`, `Hangar.tsx`, `Travel.tsx`, `Crawler.tsx` + `crawler/` room popups (`JobBoard`, `MechBay`, `Sites`, `Workshop`, `Downtime`, `Log`, `Dialog`), `Replay.tsx`, `World.tsx`, `Walker3D.tsx`, `Walker.tsx`, `Instruments.tsx`, `Glyphs.tsx`, `Sheets.tsx`, `sound.ts`.
- `src/world/` — `battle.ts` (3D battle, camera, stick billboards), `stickRig.ts`, `bay.ts`, `hangar.ts`, `crawler.ts`, `wasteland.ts`, `title.ts`, `conditions.ts`, `quality.ts`, `legacy/` (town, cantina, crawler, walker source).
- `src/three/` — `mechSpec.ts`, `walkerModel.ts`, `walkerGear.ts`, `walkerShot.ts`.
- `vendor/walker-src/` (Union Walker site), `vendor/riverwatch/` (Riverwatch salvage scene), `files/` (dungeon-town gallery + level-3d viewer, copied into `dist/files/`), `deploy/` (`manifest.json` + `worker.js` static-asset worker with SPA fallback to `../dist`).
- Other repo folders (from the town merge): `blender_*.py`, `town_*.py`, `statue_*.py`, `assets/`, `test/`, `reference/` (local only, not tracked).

### Real-fight verification facts
- Wreckers stills: `real-wreckers-stand.png`, `real-wreckers-fire.png`, `real-wreckers-flinch.png`, `real-wreckers-down-trooper.png`, `real-wreckers-both-down.png`.
- Clips: `wreckers-firing.webm` (Wastelander guard → tracer → held arm-forward fire pose), `wreckers-flinch.webm` (Wastelander lying; Trooper guard → Ramming tracer → hurt pose at 1/8 HP), `wreckers-down.webm` (Trooper standing → Needle tracer → lying flat at 0/8 HP).
- Both-down still: Wreckers live 3/6, HUD shows Wastelander 0/4 DOWN and Trooper 0/8 DOWN, both orange stick figures lying flat above the HUD rail, no beat/event/roll/modal overlay, captured by freezing clocks and using CDP `Page.captureScreenshot`.
- Playwright quirks: `page.screenshot` hangs on the animated canvas; MediaRecorder webm has `duration = Infinity` so seeking fails — sample by playing muted and drawing frames. Click animated overlays via `el.click()` in `page.evaluate`.
- Setup flow for a fresh real fight: clear localStorage, reload, pick Brawler, deploy, seed 1019, pick Wreckers, override `Date.now` +300000 so travel finishes, click "Roll out" on `.brief-card`, dismiss coach with "Got it".

---

## 4. Gaps (from `GAPS.md`, current open items)

- P0: single-player only (no GM tools, no second seat, no shared table).
- P1: cover is a per-band shield, not line of sight; real-time cooldowns replace the action economy; initiative table unused; reactor table picks first Module/System; no in-scene ejection/escape; wrecks auto-salvage at half value; Cargo Capacity unused; downtime is thin; travel/world map is new since this list; missions mostly one-shot; no custom Pilot/Mech creation; no rules reference in play; no onboarding beyond the brief card and first-job coach.
- P2: keyboard-only play, canvas descriptions, colour-blind palettes, text scaling; music/volume persistence; performance in software WebGL; one save per browser (export/import works); replay covers fights only (campaign replay absent).
- Note: `GAPS.md` predates the Dec 14–15 travel, variety, pacing and stick-pilot passes, so some P1 lines (travel, missions) are partly closed in code.

---

## 5. Local-only material

- `shots/` (about 150 MB of browser check screenshots, clips and contact sheets) is gitignored. The Wreckers shots and clips were copied into `handoff/assets/`; the rest is **LOCAL ONLY** at `/workspace/chats/ff48ccf4c9d8c66205049c35/shots/`.
- `reference/` is gitignored (**LOCAL ONLY**): `/workspace/chats/ff48ccf4c9d8c66205049c35/reference/`.
- Preview URLs from Freebuff preview are private/expiring; use `npm run dev` or the GitHub source instead.
- `deploy/` is committed but was not deployed by this chat in the final state; deployment needs a Cloudflare-style asset worker with `dist/` beside it.

---

## 6. Handoff assets included

- `handoff/assets/real-wreckers-both-down.png` — both pilots down, no beat, HUD rail visible.
- `handoff/assets/real-wreckers-stand.png`, `real-wreckers-fire.png`, `real-wreckers-flinch.png`, `real-wreckers-down-trooper.png` — real Wreckers fight stills.
- `handoff/assets/wreckers-firing.webm`, `wreckers-flinch.webm`, `wreckers-down.webm` — short canvas clips (VP8/VP9 webm, 30 fps, ~10–15 KB each).
- `handoff/assets/focus-sheet-firing.jpg`, `focus-sheet-flinch.jpg`, `focus-sheet-down.jpg` — sampled frame sheets from the clips.
- All other visuals in the game are code-generated (Three.js shapes, CSS, canvas) and carry no external art licence. Stick rig proportions and pose angles are ported from Stickman Shorts (MIT-style public GitHub skill; check its licence before reuse).
