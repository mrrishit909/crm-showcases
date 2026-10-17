'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TourLabel } from '@showcase/kit';
import { money } from '../lib/ledger';

const TOTAL = 32400; // the invoice from the journey: 300.00 + 24.00 tax

type Mode = 'same' | 'new' | 'off';
type Outcome = 'posted' | 'replayed' | 'refused';
interface Req { n: number; key: string; outcome: Outcome }

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'same', label: 'Same key (what the dialog does)', hint: 'The dialog creates one Idempotency-Key when it opens and reuses it for every submit until the command succeeds.' },
  { id: 'new', label: 'A new key every click', hint: 'Even with different keys, the invoice has nothing left to pay: row locks and the outstanding amount refuse the second request.' },
  { id: 'off', label: 'Guards removed (illustration only)', hint: 'Not a mode the app has. It shows what the two layers above exist to prevent.' },
];

/** What request number `n` does, given the earlier requests: a pure rule per mode. */
function decide(mode: Mode, prior: Req[]): Outcome {
  const posted = prior.some((r) => r.outcome === 'posted');
  if (mode === 'off') return 'posted';
  if (!posted) return 'posted';
  return mode === 'same' ? 'replayed' : 'refused';
}

const WHAT: Record<Outcome, string> = {
  posted: 'Executed: payment recorded, one journal entry posted.',
  replayed: 'Same key and same payload: the stored response is returned (Idempotent-Replay: true). Nothing runs.',
  refused: 'Refused with 409 overpayment: the invoice has 0.00 outstanding. Nothing changes.',
};

export function Idempotency() {
  const [mode, setMode] = useState<Mode>('same');
  const [reqs, setReqs] = useState<Req[]>([]);
  const list = useRef<HTMLOListElement>(null);

  const send = (count: number) =>
    setReqs((prev) => {
      let cur = prev;
      for (let i = 0; i < count; i++) cur = [...cur, { n: cur.length + 1, key: mode === 'new' ? `key ${String.fromCharCode(65 + (cur.length % 26))}` : 'key A', outcome: decide(mode, cur) }];
      return cur;
    });
  const pick = (m: Mode) => {
    setMode(m);
    setReqs([]);
  };

  const payments = reqs.filter((r) => r.outcome === 'posted').length;
  const cash = payments * TOTAL;
  const owed = TOTAL - cash;
  const bad = payments > 1;

  useEffect(() => {
    const items = list.current?.querySelectorAll('li:last-child');
    if (!items?.length) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(items, { x: -18, opacity: 0, duration: 0.45, ease: 'power3.out', clearProps: 'all' });
    });
    return () => mm.revert();
  }, [reqs.length]);

  return (
    <section id="once" className="ff-section ff-section-tight" aria-labelledby="once-h">
      <div className="ff-wrap">
        <p className="ff-folio" data-rule><span>Folio 04</span><span>Exactly once</span></p>
        <h2 id="once-h" className="ff-h2">Double-click Pay, get one payment</h2>
        <p className="ff-lede">Each press of the button below is one request to record a 324.00 payment. Press it twice, or send two at once, in each mode and watch the books.</p>
        <TourLabel className="ff-tourlabel">Product tour: an illustration of the idempotency rules on synthetic data, not a live call to the application.</TourLabel>

        <div className="ff-once">
          <fieldset className="ff-modes">
            <legend>Choose how the second request arrives</legend>
            {MODES.map((m) => (
              /* eslint-disable-next-line jsx-a11y/label-has-associated-control -- the label wraps its radio and its text */
              <label key={m.id} data-on={mode === m.id}>
                <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => pick(m.id)} />
                <span><b>{m.label}</b><small>{m.hint}</small></span>
              </label>
            ))}
          </fieldset>

          <div className="ff-pay">
            <div className="ff-invoice">
              <p className="ff-kicker">Invoice, issued</p>
              <p className="ff-big">{money(TOTAL)}</p>
              <p className="ff-small">Outstanding <b>{money(owed)}</b></p>
            </div>
            <div className="ff-controls">
              <button type="button" className="ff-btn ff-btn-primary" onClick={() => send(1)}>Record payment {money(TOTAL)}</button>
              <button type="button" className="ff-btn" onClick={() => send(2)}>Double-click it for me</button>
              <button type="button" className="ff-btn ff-btn-ghost" onClick={() => setReqs([])} disabled={!reqs.length}>Reset</button>
            </div>
            <ol className="ff-reqs" ref={list} aria-label="Requests sent">
              {reqs.length === 0 ? <li data-empty="true">No requests yet.</li> : reqs.map((r) => (
                <li key={r.n} data-outcome={r.outcome}>
                  <span className="ff-req-n">Request {r.n} <code>{r.key}</code></span>
                  <span className="ff-req-o">{WHAT[r.outcome]}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="ff-result" data-bad={bad} aria-live="polite">
            <h3 className="ff-card-h">The books after {reqs.length} request{reqs.length === 1 ? '' : 's'}</h3>
            <dl className="ff-kv">
              <div><dt>Payments recorded</dt><dd><b>{payments}</b></dd></div>
              <div><dt>Cash received</dt><dd>{money(cash)}</dd></div>
              <div><dt>Customer owes</dt><dd>{money(owed)}</dd></div>
            </dl>
            <p className="ff-verdict">
              {reqs.length === 0 ? 'Send a request to begin.' : bad ? 'Two payments for one invoice: the customer is shown as owed a refund. This is the failure the guards exist to prevent.' : payments === 1 ? 'Exactly one payment. Receivables are clear and the ledger keeps one balanced entry.' : 'No payment recorded.'}
            </p>
            <p className="ff-small">Beyond keys, the database stops a source document from posting twice (a unique posting key per document), and a payment can never exceed the invoice total (a CHECK constraint).</p>
          </div>
        </div>
      </div>
    </section>
  );
}
