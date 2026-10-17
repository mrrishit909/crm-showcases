'use client';
import { useId, useMemo, useState } from 'react';
import { TourLabel } from '@showcase/kit';
import { exact, lineTotal, ofRate, parsePrice, parseQty, parseRate, usd } from '../lib/money';

type Line = { id: number; desc: string; qty: string; price: string };
type Draft = { lines: Omit<Line, 'id'>[]; discount: string; tax: string };

const PRESETS: { key: string; label: string; draft: Draft; note: string }[] = [
  {
    key: 'juniper',
    label: 'The invoice on the real screen',
    draft: { lines: [{ desc: 'Website design sprint', qty: '2', price: '950.00' }, { desc: 'Accessibility review', qty: '1.5', price: '140.00' }], discount: '5', tax: '8' },
    note: 'These are the lines, 5% discount and 8% tax of INV-2026-00002 (Juniper Health) in the app screenshot, which shows a total of $2,164.86.',
  },
  {
    key: 'half',
    label: 'A half-cent line',
    draft: { lines: [{ desc: 'Review hours', qty: '1.5', price: '33.33' }], discount: '0', tax: '0' },
    note: 'From the CRM acceptance record: 1.5 x 33.33 is 49.995 exactly, and half up makes the line $50.00.',
  },
  {
    key: 'tax',
    label: 'Tax that needs rounding',
    draft: { lines: [{ desc: 'Fixed fee', qty: '1', price: '123.45' }], discount: '0', tax: '8' },
    note: 'From the CRM integration tests: $123.45 plus 8% tax is $133.33. The tax is 987.6 cents, and half up makes it 988.',
  },
  { key: 'blank', label: 'Empty draft', draft: { lines: [{ desc: '', qty: '1', price: '' }], discount: '0', tax: '0' }, note: 'An empty draft, like the editor screen: nothing is added until a line has a description, a quantity and a price.' },
];

const MAX_LINES = 6;
let nextId = 100;
const withIds = (d: Draft): { lines: Line[]; discount: string; tax: string } => ({ ...d, lines: d.lines.map((l) => ({ ...l, id: nextId++ })) });
const num = (n: number) => String(n).padStart(5, '0');
const rounding = (raw: bigint, scale: bigint, rounded: bigint) => (raw === rounded * scale ? 'exact' : raw > rounded * scale ? 'rounded down' : 'rounded up');

export function InvoiceBuilder() {
  const uid = useId();
  const [state, setState] = useState(() => withIds(PRESETS[0].draft));
  const [preset, setPreset] = useState<string | null>('juniper');
  const [counter, setCounter] = useState(1);
  const [issued, setIssued] = useState<{ no: string; total: bigint } | null>(null);
  const [batch, setBatch] = useState<{ req: string; no: string }[] | null>(null);
  const frozen = issued !== null;

  const calc = useMemo(() => {
    let ok = true;
    const rows = state.lines.map((l) => {
      const qty = parseQty(l.qty);
      const price = parsePrice(l.price);
      const bad = { qty: qty === null, price: price === null };
      if (!qty || price === null) { ok = false; return { l, bad, raw: 0n, rounded: 0n }; }
      const rounded = lineTotal(qty, price);
      return { l, bad, raw: qty * price, rounded };
    });
    const dbp = parseRate(state.discount);
    const tbp = parseRate(state.tax);
    if (dbp === null || tbp === null) ok = false;
    if (!ok) return { ok, rows, dbp, tbp };
    const sub = rows.reduce((a, r) => a + r.rounded, 0n);
    const disc = ofRate(sub, dbp!);
    const after = sub - disc;
    const tax = ofRate(after, tbp!);
    return { ok, rows, dbp, tbp, sub, disc, after, tax, total: after + tax, rawDisc: sub * dbp!, rawTax: after * tbp! };
  }, [state]);

  const edit = (fn: (s: typeof state) => typeof state) => { setState(fn); setPreset(null); };
  const load = (key: string) => { setState(withIds(PRESETS.find((p) => p.key === key)!.draft)); setPreset(key); setIssued(null); };
  const setLine = (id: number, k: 'desc' | 'qty' | 'price', v: string) => edit((s) => ({ ...s, lines: s.lines.map((l) => (l.id === id ? { ...l, [k]: v } : l)) }));
  const canIssue = calc.ok && !frozen && calc.total! > 0n && state.lines.every((l) => l.desc.trim());
  const issue = () => { if (!canIssue) return; setIssued({ no: `INV-2026-${num(counter)}`, total: calc.total! }); setCounter(counter + 1); };
  const race = () => {
    // ponytail: illustrative only. A real race is decided by the row lock in the database; here the order is simply shuffled.
    const reqs = ['A', 'B', 'C', 'D', 'E', 'F'].sort(() => Math.random() - 0.5);
    setBatch(reqs.map((req, i) => ({ req, no: `INV-2026-${num(counter + i)}` })));
    setCounter(counter + reqs.length);
  };
  const note = PRESETS.find((p) => p.key === preset)?.note;

  return (
    <div className="station" aria-labelledby={`${uid}-h`}>
      <div className="station-head">
        <p className="station-no" aria-hidden="true">A</p>
        <div>
          <h3 id={`${uid}-h`} className="station-title">Draft an invoice, watch every cent get rounded</h3>
          <p className="station-lede">Change a quantity, a price, the discount or the tax. Each figure is worked out in whole cents, rounded half up, once. Then issue it and it freezes.</p>
        </div>
      </div>
      <TourLabel className="tour-label" />

      <div className="chips" role="group" aria-label="Start from an example">
        {PRESETS.map((p) => (
          <button key={p.key} type="button" className="chip" aria-pressed={preset === p.key} onClick={() => load(p.key)}>{p.label}</button>
        ))}
      </div>
      <p className="preset-note" aria-live="polite">{note ?? 'Your own numbers. Pick an example to start over.'}</p>

      <div className="builder">
        <form className="sheet" onSubmit={(e) => { e.preventDefault(); issue(); }} aria-label="Invoice draft">
          <fieldset disabled={frozen} className="sheet-fields">
            <legend className="sr-only">Invoice lines</legend>
            <div className="lines-head" aria-hidden="true"><span>Description</span><span>Qty</span><span>Unit price</span><span>Amount</span><span /></div>
            {calc.rows.map(({ l, bad, rounded }, i) => (
              <div className="line" key={l.id}>
                <label className="cell c-desc"><span className="cl">Description</span>
                  <input className="fld" aria-label={`Line ${i + 1} description`} placeholder="Description" value={l.desc} onChange={(e) => setLine(l.id, 'desc', e.target.value)} />
                </label>
                <label className="cell c-qty"><span className="cl">Qty</span>
                  <input className="fld num" inputMode="decimal" aria-label={`Line ${i + 1} quantity (up to 3 decimals)`} aria-invalid={bad.qty} value={l.qty} onChange={(e) => setLine(l.id, 'qty', e.target.value)} />
                </label>
                <label className="cell c-price"><span className="cl">Unit price</span>
                  <input className="fld num" inputMode="decimal" aria-label={`Line ${i + 1} unit price in dollars (up to 2 decimals)`} aria-invalid={bad.price} placeholder="0.00" value={l.price} onChange={(e) => setLine(l.id, 'price', e.target.value)} />
                </label>
                <output className="amt" aria-label={`Line ${i + 1} amount`}>{bad.qty || bad.price ? '-' : usd(rounded)}</output>
                <button type="button" className="icon-btn" aria-label={`Remove line ${i + 1}`} disabled={frozen || state.lines.length === 1} onClick={() => edit((s) => ({ ...s, lines: s.lines.filter((x) => x.id !== l.id) }))}>
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>
            ))}
            <div className="sheet-row">
              <button type="button" className="btn ghost" disabled={frozen || state.lines.length >= MAX_LINES} onClick={() => edit((s) => ({ ...s, lines: [...s.lines, { id: nextId++, desc: '', qty: '1', price: '' }] }))}>Add line</button>
              <label className="rate">Discount %
                <input className="fld num" inputMode="decimal" aria-invalid={calc.dbp === null} value={state.discount} onChange={(e) => edit((s) => ({ ...s, discount: e.target.value }))} />
              </label>
              <label className="rate">Tax %
                <input className="fld num" inputMode="decimal" aria-invalid={calc.tbp === null} value={state.tax} onChange={(e) => edit((s) => ({ ...s, tax: e.target.value }))} />
              </label>
            </div>
          </fieldset>
          {!calc.ok && <p className="err" role="status">A quantity needs up to 3 decimals and must be above zero, a price up to 2 decimals, a rate 0 to 100 with up to 2 decimals. Fix the marked field to see the totals.</p>}
          <div className="sheet-actions">
            <button type="submit" className="btn solid" disabled={!canIssue}>{frozen ? 'Issued' : 'Issue invoice'}</button>
            <button type="button" className="btn ghost" onClick={() => { load('blank'); setBatch(null); }}>Start a new draft</button>
          </div>
          {frozen && (
            <p className="frozen" role="status">
              <strong>{issued.no}</strong> issued for {usd(issued.total)}. The lines above are now a frozen snapshot: only a payment, a reversal or a void can follow. Draft inputs are locked.
            </p>
          )}
        </form>

        <div className="steps" aria-live="polite">
          <h4 className="steps-title">The arithmetic, step by step</h4>
          {calc.ok ? (
            <ol className="calc">
              {calc.rows.map((r, i) => (
                <li key={r.l.id}>
                  <span className="k">Line {i + 1}</span>
                  <span className="v">{r.l.qty.trim()} x ${r.l.price.trim()} = ${exact(r.raw, 5)} <b>{usd(r.rounded)}</b> <i className="tag">{rounding(r.raw, 1000n, r.rounded)}</i></span>
                </li>
              ))}
              <li><span className="k">Subtotal</span><span className="v">sum of the rounded lines <b>{usd(calc.sub!)}</b></span></li>
              <li><span className="k">Discount</span><span className="v">{usd(calc.sub!)} x {state.discount.trim()}% = ${exact(calc.rawDisc!, 6)} <b>-{usd(calc.disc!)}</b> <i className="tag">{rounding(calc.rawDisc!, 10000n, calc.disc!)}</i></span></li>
              <li><span className="k">After discount</span><span className="v">{usd(calc.sub!)} - {usd(calc.disc!)} <b>{usd(calc.after!)}</b></span></li>
              <li><span className="k">Tax</span><span className="v">{usd(calc.after!)} x {state.tax.trim()}% = ${exact(calc.rawTax!, 6)} <b>+{usd(calc.tax!)}</b> <i className="tag">{rounding(calc.rawTax!, 10000n, calc.tax!)}</i></span></li>
              <li className="total"><span className="k">Total</span><span className="v"><b>{usd(calc.total!)}</b></span></li>
            </ol>
          ) : (
            <p className="muted">Totals appear once every field is valid.</p>
          )}
          <p className="fine">Discount is taken from the subtotal. Tax is taken from the discounted amount. The CRM&rsquo;s browser editor and its server share one money module, so a preview equals what is stored.</p>
        </div>
      </div>

      <div className="counter">
        <div>
          <h4 className="steps-title">Invoices issued at the same moment never share a number</h4>
          <p className="fine">Numbers come from one counter row that is locked inside the issuing transaction, so simultaneous requests queue up and each gets the next number. The CRM&rsquo;s integration suite issued 20 at once and got 20 distinct, gapless numbers. This button only illustrates the outcome (the order below is shuffled for show); it does not run a database. Next number in this tour: INV-2026-{num(counter)}.</p>
        </div>
        <button type="button" className="btn ghost" onClick={race}>Issue 6 at the same moment</button>
        {batch && (
          <ul className="race" aria-label="Numbers handed out">
            {batch.map((b) => <li key={b.req}><span>Request {b.req}</span><b>{b.no}</b></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
