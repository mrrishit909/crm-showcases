'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { TourLabel } from '@showcase/kit';
import { ACCOUNTS, RECEIVE_QTY, SELL_QTY, STEPS, UNIT_COST, UNIT_PRICE, money, stateAt, totals } from '../lib/ledger';

const COPY = [
  'Ten units of the demo product arrive at 40.00 each. Stock goes up, and the cost lands in Inventory against Stock Received Clearing (there is no purchasing module).',
  'Mark the opportunity Won and press Convert to sales order. The customer and the lines (3 units at 100.00) come across with nothing retyped, and a won opportunity converts to at most one order. The order is confirmed. Nothing is posted yet.',
  'Fulfill 3 from the warehouse. Their cost leaves Inventory at the moving average (40.00 a unit) and goes to Cost of Goods Sold. Stock falls to 7.',
  'Invoice what was fulfilled: 300.00 subtotal plus 8.00% flat tax, rounded half up once on the subtotal, is 24.00. Total 324.00. Receivables are debited, Revenue and Sales Tax Payable credited.',
  'Record payment of 324.00. Cash is debited, Receivables credited, and the customer owes 0.00.',
];

export function Tour() {
  const [step, setStep] = useState(0);
  const [retries, setRetries] = useState(0);
  const s = useMemo(() => stateAt(step), [step]);
  const t = totals(s);
  const panel = useRef<HTMLDivElement>(null);

  // flash only the figures that changed; reduced motion gets the numbers with no flash
  useEffect(() => {
    const root = panel.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    const cells = [...root.querySelectorAll<HTMLElement>('[data-flash]')];
    const changed = cells.filter((c) => c.dataset.v !== undefined && c.dataset.v !== c.textContent);
    cells.forEach((c) => (c.dataset.v = c.textContent ?? ''));
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (changed.length) gsap.fromTo(changed, { backgroundColor: 'rgba(242,195,91,0.45)' }, { backgroundColor: 'rgba(242,195,91,0)', duration: 1.2, ease: 'power2.out', clearProps: 'backgroundColor' });
    });
    return () => mm.revert();
  }, [step]);

  const go = (n: number) => {
    setStep(n);
    setRetries(0);
  };
  const owed = s.invoiceTotal - s.paid;
  const last = s.entries.at(-1);

  return (
    <section id="tour" className="ff-section" aria-labelledby="tour-h">
      <div className="ff-wrap">
        <p className="ff-folio" data-rule><span>Folio 03</span><span>The journey</span></p>
        <h2 id="tour-h" className="ff-h2">Walk the defining journey, one posting at a time</h2>
        <p className="ff-lede">Step through receive, win and convert, fulfill, invoice and pay. The stock and the trial balance below are computed in this page with the same integer-cent rules the app declares.</p>
        <TourLabel className="ff-tourlabel">Product tour: illustrative, computed in your browser on synthetic data, and not connected to the application or any backend.</TourLabel>

        <dl className="ff-rules" aria-label="Declared money rules">
          <div><dt>Money</dt><dd>USD, integer cents, whole-unit quantities</dd></div>
          <div><dt>Tax</dt><dd>One flat rate (8.00% here), rounded half up once per invoice on the subtotal</dd></div>
          <div><dt>Costing</dt><dd>Moving average per product and warehouse; the last unit issued takes the remainder</dd></div>
          <div><dt>Stock</dt><dd>Negative stock is prohibited</dd></div>
        </dl>

        <div className="ff-tour" ref={panel}>
          <div className="ff-steps">
            <ol className="ff-stepper" aria-label="Journey steps">
              {STEPS.map((st, i) => {
                const n = i + 1;
                const state = step === n ? 'current' : step > n ? 'done' : 'todo';
                return (
                  <li key={st.id} data-state={state}>
                    <button type="button" onClick={() => go(n)} aria-current={step === n ? 'step' : undefined}>
                      <span className="ff-stepnum"><span className="sr-only">Step </span>{n}</span>
                      <span className="ff-steptxt"><b>{st.title}</b><small>{st.module}</small></span>
                      {state === 'done' ? <span className="sr-only">, done</span> : null}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="ff-stepcard">
              <p className="ff-kicker">{step === 0 ? 'Start' : `Step ${step} of 5 · ${STEPS[step - 1].module}`}</p>
              <h3>{step === 0 ? 'Empty books, empty shelves' : STEPS[step - 1].title}</h3>
              <p>{step === 0 ? 'Nothing is received yet, so stock is 0 and the trial balance has no lines. Press Next to receive ten units, or pick any step: each one replays the journey from the start.' : COPY[step - 1]}</p>
              {last && (step === 1 || step >= 3) ? (
                <table className="ff-entry">
                  <caption>Journal entry posted: {last.label}</caption>
                  <thead><tr><th scope="col">Account</th><th scope="col" className="num">Debit</th><th scope="col" className="num">Credit</th></tr></thead>
                  <tbody>
                    {last.lines.map((l) => (
                      <tr key={l.acct}><td>{l.acct} {ACCOUNTS.find((a) => a.code === l.acct)?.name}</td><td className="num">{l.dr ? money(l.dr) : ''}</td><td className="num">{l.cr ? money(l.cr) : ''}</td></tr>
                    ))}
                  </tbody>
                </table>
              ) : step === 2 ? <p className="ff-nopost">No journal entry: converting and confirming move no stock and no money.</p> : null}
              <div className="ff-controls">
                <button type="button" className="ff-btn" onClick={() => go(step - 1)} disabled={step === 0}>Back</button>
                <button type="button" className="ff-btn ff-btn-primary" onClick={() => go(step + 1)} disabled={step === 5}>{step === 5 ? 'Journey complete' : `Next: ${STEPS[step].title}`}</button>
                <button type="button" className="ff-btn" onClick={() => go(0)} disabled={step === 0}>Reset</button>
              </div>
              <div className="ff-retry">
                <button type="button" className="ff-btn ff-btn-ghost" onClick={() => setRetries((r) => r + 1)} disabled={step === 0}>Retry this step with the same key</button>
                <p aria-live="polite">
                  {step === 0 ? 'Retry is available once a step has run.' : retries === 0 ? 'Every posting command carries an Idempotency-Key. Retry it and see what changes.' : `Retried ${retries} time${retries === 1 ? '' : 's'}: the stored response is replayed (Idempotent-Replay: true). Stock movements ${s.movements}, journal entries ${s.entries.length}: unchanged.`}
                </p>
              </div>
            </div>
          </div>

          <div className="ff-live" aria-label="Live books">
            <p className="sr-only" aria-live="polite">{`After step ${step}: stock on hand ${s.qty}, customer owes ${money(owed)}, debits ${money(t.dr)} and credits ${money(t.cr)}.`}</p>
            <div className="ff-cards">
              <div className="ff-card">
                <h3 className="ff-card-h">Stock on hand</h3>
                <p className="ff-big"><span data-flash>{s.qty}</span><small> of {RECEIVE_QTY} units</small></p>
                <div className="ff-bins" aria-hidden="true">
                  {Array.from({ length: RECEIVE_QTY }, (_, i) => (
                    <i key={i} data-bin={i < s.qty ? 'in' : i < s.qty + s.sold ? 'out' : 'empty'} />
                  ))}
                </div>
                <p className="ff-small">Inventory value <b data-flash>{money(s.stockValue)}</b>{s.qty ? <> at {money(UNIT_COST)} a unit</> : null}. {s.sold ? `${SELL_QTY} shipped.` : ''}</p>
              </div>
              <div className="ff-card">
                <h3 className="ff-card-h">Sales order</h3>
                {s.order === 'none' ? <p className="ff-small">No order yet. It appears when the won opportunity converts.</p> : (
                  <dl className="ff-kv">
                    <div><dt>Ordered</dt><dd>{SELL_QTY} at {money(UNIT_PRICE)}</dd></div>
                    <div><dt>Fulfilled</dt><dd><span data-flash>{s.fulfilled}</span></dd></div>
                    <div><dt>Invoiced</dt><dd><span data-flash>{s.invoiced}</span></dd></div>
                    <div><dt>Invoice total</dt><dd><span data-flash>{s.invoiceTotal ? money(s.invoiceTotal) : 'none'}</span></dd></div>
                    <div><dt>Customer owes</dt><dd><b data-flash>{money(owed)}</b></dd></div>
                  </dl>
                )}
              </div>
            </div>

            <div className="ff-tb">
              <table>
                <caption>Trial balance, USD</caption>
                <thead><tr><th scope="col">Account</th><th scope="col" className="num">Debit</th><th scope="col" className="num">Credit</th></tr></thead>
                <tbody>
                  {ACCOUNTS.map((a) => {
                    const n = s.net[a.code];
                    return (
                      <tr key={a.code} data-zero={n === 0}>
                        <th scope="row"><code>{a.code}</code> {a.name}</th>
                        <td className="num"><span data-flash>{n > 0 ? money(n) : ''}</span></td>
                        <td className="num"><span data-flash>{n < 0 ? money(-n) : ''}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Totals <em data-ok={t.dr === t.cr}>{t.dr === t.cr ? (t.dr === 0 ? 'no lines yet' : 'balanced') : 'OUT OF BALANCE'}</em></th>
                    <td className="num"><span data-flash>{money(t.dr)}</span></td>
                    <td className="num"><span data-flash>{money(t.cr)}</span></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
