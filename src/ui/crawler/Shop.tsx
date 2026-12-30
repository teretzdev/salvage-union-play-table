// The crawler's trading post: Tally buys and sells from the parts shelf. Traders
// ask three times salvage value, so the workshop stays the cheaper way to gear.
import { useState } from 'react';
import { CATALOGUE } from '../../data/catalogue';
import { worldNpc } from '../../data/world';
import { buyCostOf, buyItem, canPay, tradeMarkup, type Campaign } from '../../engine/campaign';
import { spokenLine, standingOf } from '../../engine/missions';
import { CostTag, costLabel } from '../Instruments';
import { GearIcon, gearIcon } from '../Glyphs';

interface Props {
  campaign: Campaign;
  onChange: (c: Campaign) => void;
}

export default function Shop({ campaign, onChange }: Props) {
  const [tab, setTab] = useState<'system' | 'module'>('system');
  const parts = CATALOGUE.filter((item) => item.kind === tab);
  const tally = worldNpc('tally');
  const standing = standingOf(campaign.standing, 'tally');
  const markup = tradeMarkup(standing);
  const line = tally ? spokenLine(tally, standing) : null;

  return (
    <div className="dialog-stack">
      {line && (
        <p className="hint">
          <b>Tally:</b> &ldquo;{line}&rdquo;
        </p>
      )}
      <div className="tabs">
        <button className={`chip ${tab === 'system' ? 'on' : ''}`} onClick={() => setTab('system')}>
          Systems
        </button>
        <button className={`chip ${tab === 'module' ? 'on' : ''}`} onClick={() => setTab('module')}>
          Modules
        </button>
      </div>
      <ul className="workshop">
        {parts.map((item) => {
          const price = buyCostOf(item.name, markup);
          const affordable = canPay(campaign.scrap, price);
          return (
            <li key={item.name} className={affordable ? '' : 'short'}>
              <div className="part-head">
                <strong>
                  <GearIcon name={gearIcon(item.name)} size={16} className="part-glyph" />
                  {item.name}
                </strong>
                <span className="part-meta">
                  T{item.tech} &middot; {item.slots} slot{item.slots === 1 ? '' : 's'} &middot; salvage {item.salvage}
                </span>
                <span className="part-detail" title={item.detail}>
                  {item.detail}
                </span>
              </div>
              <button
                className="job craft"
                disabled={!affordable}
                title={affordable ? `Buy it, x${markup} salvage` : `Needs ${costLabel(price)}`}
                onClick={() => onChange(buyItem(campaign, item.name, markup))}
              >
                <CostTag cost={price} />
                <span className="job-name">Buy</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="hint">
        Bought parts land on the parts shelf in the Mech bay. Tally asks {markup}&times; salvage value
        {markup === 2 ? ' (friendly)' : markup === 4 ? ' (cold)' : ''}; the workshop builds at two. Trail traders use the
        same rule with their own face.
      </p>
    </div>
  );
}
