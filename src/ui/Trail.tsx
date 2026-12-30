// The open trail: walk the frame out of Crawler #279 across a tight map of
// places. Traders sell gear, wrecks and caches give scrap, camps take Stress
// off and relays point at other places on the same route.
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CATALOGUE } from '../data/catalogue';
import type { Pregen } from '../data/pregens';
import { siteById, worldNpc } from '../data/world';
import {
  buyCostOf,
  buyItem,
  canPay,
  collectScrap,
  helpAtSite,
  lootSite,
  restAtCamp,
  setTrailRoute,
  tradeMarkup,
  type Campaign,
} from '../engine/campaign';
import { spokenLine, standingLabel, standingOf, standingTone } from '../engine/missions';
import { conditionsFor } from '../world/conditions';
import { createTrailRun, type TrailHandle, type WalkDir } from '../world/expedition';
import {
  KIND_INFO,
  SPACE_KINDS,
  defaultTrailSeed,
  generateTrail,
  relayRumor,
  siteYield,
  type TrailSpace,
} from '../world/trail';
import type { WalkerVariant } from '../three/walkerModel';
import { CostTag, costLabel } from './Instruments';
import { GearIcon, gearIcon } from './Glyphs';

interface Props {
  campaign: Campaign;
  pregen: Pregen;
  variant?: WalkerVariant;
  damaged: boolean;
  gear: string[];
  onChange: (c: Campaign) => void;
  onExit: () => void;
}

export default function Trail({ campaign, pregen, variant, damaged, gear, onChange, onExit }: Props) {
  const conditions = conditionsFor(campaign.week);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<TrailHandle | null>(null);
  const [here, setHere] = useState<TrailSpace | null>(null);
  const [pos, setPos] = useState({ x: 0, z: 0, heading: 0 });
  const [note, setNote] = useState<string | null>(null);
  const [trade, setTrade] = useState(false);
  const [tab, setTab] = useState<'system' | 'module'>('system');
  const [offline, setOffline] = useState(false);

  // A route is picked once per run, then kept in the save.
  useEffect(() => {
    if (!campaign.trail.seed) onChange(setTrailRoute(campaign, defaultTrailSeed(campaign.pilotId)));
  }, [campaign, onChange]);

  const seed = campaign.trail.seed || defaultTrailSeed(campaign.pilotId);
  const trail = useMemo(() => generateTrail(seed), [seed]);
  const looted = useMemo(() => new Set(campaign.trail.looted), [campaign.trail.looted]);
  const expert = pregen.pilot.abilities.some((a) => a.name === 'Expert Salvager');
  const gearKey = (gear ?? []).join('|');
  const gearRef = useRef(gear);
  gearRef.current = gear;

  // The scene is rebuilt only when the route or the week's sky changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHere(null);
    setNote(null);
    setTrade(false);
    let handle: TrailHandle | null = null;
    try {
      handle = createTrailRun(canvas, trail, {
        variant,
        damaged: !!damaged,
        gear: gearRef.current,
        conditions,
        hooks: {
          onSpace: (space) => {
            setHere(space);
            setTrade(false);
            setNote(null);
          },
        },
      });
    } catch {
      setOffline(true);
      return;
    }
    setOffline(false);
    handleRef.current = handle;
    const timer = window.setInterval(() => {
      if (handleRef.current) setPos(handleRef.current.position());
    }, 100);
    return () => {
      window.clearInterval(timer);
      handleRef.current = null;
      handle?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trail, variant, damaged, gearKey, conditions.time, conditions.weather]);

  // Keys stay live outside the canvas too; the buttons share the same inputs.
  const hold = (dir: WalkDir, down: boolean) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (down) event.currentTarget.setPointerCapture?.(event.pointerId);
    handleRef.current?.setInput(dir, down);
  };

  // The place belongs to a site and a face from the world data, so the same
  // standing the job board uses sets the welcome, the price and the yield.
  const site = here ? siteById(here.siteId) : undefined;
  const patron = here ? worldNpc(here.patronId) : undefined;
  const standing = here ? standingOf(campaign.standing, here.patronId) : 0;
  const markup = tradeMarkup(standing);
  const yieldCost = here && (here.kind === 'salvage' || here.kind === 'cache') ? siteYield(here, seed, expert, standing) : null;

  /** The first favour done at a place warms its face; later visits do not. */
  const withFavour = (next: Campaign, space: TrailSpace): Campaign => {
    if (looted.has(space.id)) return next;
    return helpAtSite(lootSite(next, space.id), space.patronId);
  };

  const strip = () => {
    if (!here || !yieldCost || looted.has(here.id)) return;
    const line = `Salvaged ${yieldCost.amount} Tech ${yieldCost.tech} scrap at ${here.name}.`;
    onChange(withFavour(collectScrap(campaign, yieldCost, line), here));
    setNote(`+${yieldCost.amount} Tech ${yieldCost.tech} scrap banked.`);
  };

  const rest = () => {
    if (!here || looted.has(here.id)) return;
    if (campaign.pilotStress <= 0) {
      setNote('The crew is already rested.');
      return;
    }
    onChange(withFavour(restAtCamp(campaign), here));
    setNote('Pilot Stress down 2.');
  };

  const listen = () => {
    if (here) setNote(relayRumor(here, trail));
  };

  const buy = (name: string) => {
    if (!here) return;
    const price = buyCostOf(name, markup);
    if (!canPay(campaign.scrap, price)) return;
    onChange(withFavour(buyItem(campaign, name, markup), here));
    setNote(`${name} bought for ${costLabel(price)} scrap and racked on the parts shelf.`);
  };

  const newRoute = () => {
    const next = Math.floor(Math.random() * 90000) + 10000;
    onChange(setTrailRoute(campaign, next));
  };

  // Minimap bounds, in metres with a little dust round the edge.
  const mm = useMemo(() => {
    const xs = trail.spaces.map((s) => s.x);
    const zs = trail.spaces.map((s) => s.z);
    const pad = 16;
    const minX = Math.min(...xs) - pad;
    const maxX = Math.max(...xs) + pad;
    const minZ = Math.min(...zs) - pad;
    const maxZ = Math.max(...zs) + pad;
    return { minX, minZ, w: maxX - minX, h: maxZ - minZ };
  }, [trail]);
  const at = (id: string) => trail.spaces.find((s) => s.id === id);

  const goods = CATALOGUE.filter((item) => item.kind === tab);
  const kinds = SPACE_KINDS.filter((k) => trail.spaces.some((s) => s.kind === k));

  return (
    <main className="trail">
      <canvas ref={canvasRef} className="trail-bg" aria-hidden="true" />
      <div className="trail-grade" aria-hidden="true" />

      <header className="trail-hud">
        <div>
          <span className="brief-kicker">
            Open trail &middot; Route {seed}
          </span>
          <h2>
            {trail.spaces.length} places around Crawler #279
          </h2>
        </div>
        <div className="crawler-hud-actions">
          <button className="ghost" onClick={newRoute}>
            New route
          </button>
          <button className="ghost" onClick={onExit}>
            Back to crawler
          </button>
        </div>
      </header>

      <aside className="trail-side">
        <section className="trail-map" aria-label="Trail map">
          <svg viewBox={`${mm.minX} ${mm.minZ} ${mm.w} ${mm.h}`} role="img" aria-label="Map of the places on this route">
            {trail.links.map((l) => {
              const a = at(l.a);
              const b = at(l.b);
              if (!a || !b) return null;
              return <line key={`${l.a}-${l.b}`} x1={a.x} y1={a.z} x2={b.x} y2={b.z} className="mm-link" />;
            })}
            {trail.spaces.map((s) =>
              s.kind === 'hub' ? (
                <rect key={s.id} x={s.x - 3.6} y={s.z - 3.6} width="7.2" height="7.2" className="mm-dot mm-hub" />
              ) : (
                <circle
                  key={s.id}
                  cx={s.x}
                  cy={s.z}
                  r={3}
                  className={`mm-dot mm-${s.kind}${looted.has(s.id) ? ' mm-used' : ''}`}
                />
              ),
            )}
            <polygon
              points="0,-5.5 3.6,4.2 -3.6,4.2"
              className="mm-you"
              transform={`translate(${pos.x} ${pos.z}) rotate(${(pos.heading * 180) / Math.PI + 180})`}
            />
          </svg>
          <ul className="trail-legend">
            {kinds.map((k) => (
              <li key={k}>
                <i className={`mm-key mm-${k}`} />
                {KIND_INFO[k].label}
              </li>
            ))}
          </ul>
        </section>

        <section className="trail-card" aria-live="polite">
          {offline ? (
            <p className="hint">The trail needs WebGL to draw. The map and the places are still listed here.</p>
          ) : null}
          {here ? (
            <>
              <span className="brief-kicker">
                {KIND_INFO[here.kind].label} &middot; {site?.name ?? here.name} &middot; T{here.tech}
                {here.role === 'cluster' ? ' · cluster' : here.role === 'spur' ? ' · spur' : here.role === 'gateway' ? ' · spoke' : ''}
              </span>
              <h3>{here.name}</h3>
              <p>{here.blurb}</p>

              {patron && (
                <div className="trail-face">
                  <div className="face-head">
                    <strong>{patron.name}</strong>
                    <span className="muted small">{patron.role}</span>
                    <span className={`face-stand ${standingTone(standing)}`}>{standingLabel(standing)}</span>
                  </div>
                  <p className="face-line">&ldquo;{spokenLine(patron, standing)}&rdquo;</p>
                </div>
              )}

              {here.kind === 'hub' && (
                <p className="hint">Follow the walkways or cut across the dust. Places group on each spoke, and some run on in a line.</p>
              )}

              {here.kind === 'trader' && (
                <>
                  <button className="primary" onClick={() => setTrade((v) => !v)} aria-expanded={trade}>
                    {trade ? 'Close the stall' : KIND_INFO.trader.action}
                  </button>
                  {trade && (
                    <div className="trail-shop">
                      <div className="tabs">
                        <button className={`chip ${tab === 'system' ? 'on' : ''}`} onClick={() => setTab('system')}>
                          Systems
                        </button>
                        <button className={`chip ${tab === 'module' ? 'on' : ''}`} onClick={() => setTab('module')}>
                          Modules
                        </button>
                      </div>
                      <ul className="workshop trail-goods">
                        {goods.map((item) => {
                          const price = buyCostOf(item.name, markup);
                          const ok = canPay(campaign.scrap, price);
                          return (
                            <li key={item.name} className={ok ? '' : 'short'}>
                              <div className="part-head">
                                <strong>
                                  <GearIcon name={gearIcon(item.name)} size={16} className="part-glyph" />
                                  {item.name}
                                </strong>
                                <span className="part-meta">
                                  T{item.tech} &middot; {item.slots} slot{item.slots === 1 ? '' : 's'}
                                </span>
                              </div>
                              <button
                                className="job craft"
                                disabled={!ok}
                                title={ok ? 'Buy it' : `Needs ${costLabel(price)}`}
                                onClick={() => buy(item.name)}
                              >
                                <CostTag cost={price} />
                                <span className="job-name">Buy</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="hint">
                        {patron?.name ?? 'This trader'} asks {markup}&times; salvage value
                        {markup === 2 ? ' (friendly)' : markup === 4 ? ' (cold)' : ''}. The workshop builds at two.
                      </p>
                    </div>
                  )}
                </>
              )}

              {(here.kind === 'salvage' || here.kind === 'cache') && yieldCost && (
                <>
                  {looted.has(here.id) ? (
                    <p className="hint ok">{here.kind === 'cache' ? 'This cache is empty.' : 'This wreck is stripped.'}</p>
                  ) : (
                    <button className="primary" onClick={strip}>
                      {KIND_INFO[here.kind].action} &middot; +{yieldCost.amount} T{yieldCost.tech}
                    </button>
                  )}
                  {standing >= 1 && !looted.has(here.id) && (
                    <p className="hint">
                      {patron?.name ?? 'The face here'} is {standingLabel(standing)}: +1 scrap in the haul.
                    </p>
                  )}
                  {expert && <p className="hint">Expert Salvager: +1 scrap at every wreck and cache.</p>}
                </>
              )}

              {here.kind === 'camp' && (
                <>
                  {looted.has(here.id) ? (
                    <p className="hint ok">The crew already rested here.</p>
                  ) : (
                    <button className="primary" onClick={rest}>
                      {KIND_INFO.camp.action} &middot; Stress &minus;2
                    </button>
                  )}
                </>
              )}

              {here.kind === 'relay' && (
                <button className="primary" onClick={listen}>
                  {KIND_INFO.relay.action}
                </button>
              )}

              {note && <p className="hint ok trail-note">{note}</p>}
            </>
          ) : (
            <p className="hint">Out on the dust. Walk on to the next place.</p>
          )}
        </section>
      </aside>

      <nav className="trail-pad" aria-label="Walk controls">
        <button className="pad-btn" aria-label="Turn left" onPointerDown={hold('left', true)} onPointerUp={hold('left', false)} onPointerCancel={hold('left', false)} onLostPointerCapture={hold('left', false)}>
          &#9664;
        </button>
        <button className="pad-btn up" aria-label="Walk forward" onPointerDown={hold('forward', true)} onPointerUp={hold('forward', false)} onPointerCancel={hold('forward', false)} onLostPointerCapture={hold('forward', false)}>
          &#9650;
        </button>
        <button className="pad-btn" aria-label="Walk back" onPointerDown={hold('back', true)} onPointerUp={hold('back', false)} onPointerCancel={hold('back', false)} onLostPointerCapture={hold('back', false)}>
          &#9660;
        </button>
        <button className="pad-btn" aria-label="Turn right" onPointerDown={hold('right', true)} onPointerUp={hold('right', false)} onPointerCancel={hold('right', false)} onLostPointerCapture={hold('right', false)}>
          &#9654;
        </button>
      </nav>
      <p className="trail-hint">W / S walk &middot; A / D turn &middot; or hold the buttons</p>
    </main>
  );
}
