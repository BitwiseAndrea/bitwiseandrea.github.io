// LandOrder.jsx
// -----------------------------------------------------------------------------
// The order form on the Oklahoma Land Maps page: choose the land from lists of
// what exists (county → township → range → section → quarter, from the land
// index the shop also uses), choose a format, and go straight to Shopify
// checkout with the land's map code on the order. A postcard's ?code= link
// chooses the land in advance.
//
// Rendered by ProjectLanding for a content block of type 'land-order':
//   { type: 'land-order', index: '/…/ok-land-index.json', shop: 'https://…',
//     formats: [{ name, price, variant }] }

import React, { useEffect, useMemo, useState } from 'react';

const WORDS = { N: 'North', S: 'South', E: 'East', W: 'West' };
const QUARTERS = [['NW', 'Northwest'], ['NE', 'Northeast'], ['SW', 'Southwest'], ['SE', 'Southeast']];
const CODE = /^([A-Z]{3,10})-(\d{1,2})-(\d{1,2}[NS])-(\d{1,2}[EW])-(NW|NE|SW|SE)$/;

const spell = (v) => `${v.slice(0, -1)} ${WORDS[v.slice(-1)]}`;
const byNumber = (a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b);

function sectionsIn(mask) {
  if (!mask) return [];
  const bits = BigInt(`0x${mask}`);
  const out = [];
  for (let i = 1; i <= 36; i += 1) if ((bits >> BigInt(i - 1)) & 1n) out.push(String(i));
  return out;
}

function Choice({ label, value, onChange, options, disabled }) {
  return (
    <label className="land-order__field">
      <span className="land-order__label">{label}</span>
      <span className="land-order__select">
        <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          <option value="">Choose…</option>
          {options.map(([v, text]) => (
            <option key={v} value={v}>{text}</option>
          ))}
        </select>
      </span>
    </label>
  );
}

export default function LandOrder({ block }) {
  const [index, setIndex] = useState(null);
  const [county, setCounty] = useState('');
  const [twp, setTwp] = useState('');
  const [rng, setRng] = useState('');
  const [sec, setSec] = useState('');
  const [quarter, setQuarter] = useState('');
  const [format, setFormat] = useState(block.formats[1]?.variant ?? block.formats[0].variant);

  useEffect(() => {
    let live = true;
    fetch(block.index).then((r) => r.json()).then((d) => {
      if (!live) return;
      setIndex(d);
      const m = (new URLSearchParams(window.location.search).get('code') || '').toUpperCase().match(CODE);
      if (m) {   // a postcard's link: choose its land, if it's land we know
        const name = Object.keys(d).find((k) => d[k].code === m[1]);
        const tr = `${m[3]} ${m[4]}`;
        if (name && sectionsIn(d[name].t[tr]).includes(String(parseInt(m[2], 10)))) {
          setCounty(name); setTwp(m[3]); setRng(m[4]); setSec(String(parseInt(m[2], 10))); setQuarter(m[5]);
        }
      }
    });
    return () => { live = false; };
  }, [block.index]);

  const towns = useMemo(() => (index && county ? Object.keys(index[county].t) : []), [index, county]);
  const townships = useMemo(() => [...new Set(towns.map((k) => k.split(' ')[0]))].sort(byNumber), [towns]);
  const ranges = useMemo(() => towns.filter((k) => k.split(' ')[0] === twp).map((k) => k.split(' ')[1]).sort(byNumber), [towns, twp]);
  const sections = useMemo(() => (index && county ? sectionsIn(index[county].t[`${twp} ${rng}`]) : []), [index, county, twp, rng]);

  const code = index && county && twp && rng && sec && quarter
    ? [index[county].code, sec, twp, rng, quarter].join('-')
    : '';
  const chosen = block.formats.find((f) => f.variant === format);
  const checkout = code
    ? `${block.shop}/cart/add?id=${format}&quantity=1&properties%5BMap%20code%5D=${encodeURIComponent(code)}&return_to=%2Fcheckout`
    : null;

  return (
    <section className="land-order" aria-label="Order a map of your land">
      <h2 className="land-order__title">{block.title ?? 'Order a map of your land'}</h2>
      {block.intro ? <p className="land-order__intro">{block.intro}</p> : null}

      <div className="land-order__grid">
        <Choice label="County" value={county} disabled={!index}
          options={index ? Object.keys(index).sort().map((c) => [c, `${c} County`]) : []}
          onChange={(v) => { setCounty(v); setTwp(''); setRng(''); setSec(''); }} />
        <Choice label="Township" value={twp} disabled={!townships.length}
          options={townships.map((t) => [t, spell(t)])}
          onChange={(v) => { setTwp(v); setRng(''); setSec(''); }} />
        <Choice label="Range" value={rng} disabled={!ranges.length}
          options={ranges.map((r) => [r, spell(r)])}
          onChange={(v) => { setRng(v); setSec(''); }} />
        <Choice label="Section" value={sec} disabled={!sections.length}
          options={sections.map((s) => [s, `Section ${s}`])} onChange={setSec} />
        <Choice label="Quarter" value={quarter} disabled={!sec} options={QUARTERS} onChange={setQuarter} />
      </div>

      <fieldset className="land-order__formats">
        <legend className="land-order__label">Format</legend>
        {block.formats.map((f) => (
          <label key={f.variant} className={`land-order__format${f.variant === format ? ' is-chosen' : ''}`}>
            <input type="radio" name="land-order-format" value={f.variant} checked={f.variant === format}
              onChange={() => setFormat(f.variant)} />
            <span className="land-order__format-name">{f.name}</span>
            <span className="land-order__format-price">${f.price}</span>
          </label>
        ))}
      </fieldset>

      <div className="land-order__buy">
        <p className="land-order__code" aria-live="polite">
          {code ? <>Your map code <code>{code}</code></> : 'Choose your land to see its map code.'}
        </p>
        {checkout ? (
          <a className="project__cta project__cta--primary" href={checkout} data-magnetic>
            Buy · ${chosen?.price}
            <span aria-hidden="true">→</span>
          </a>
        ) : (
          <span className="project__cta project__cta--primary land-order__buy--waiting" aria-disabled="true">
            Buy · ${chosen?.price}
          </span>
        )}
      </div>
    </section>
  );
}
