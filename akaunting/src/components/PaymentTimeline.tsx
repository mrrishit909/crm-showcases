'use client';
import { useId, useRef, useState } from 'react';
import { TourLabel } from '@showcase/kit';
import { parsePrice, usd } from '../lib/money';

/** INV-2026-00002 (Juniper Health) as in the real screenshot: issued Oct 5, due Nov 4, total $2,164.86, one $1,000.00 card payment on Oct 12 ("JH deposit"). */
const INV = { no: 'INV-2026-00002', client: 'Juniper Health', issued: '2026-10-05', due: '2026-11-04', total: 216486, today: '2026-10-17' };

type Pay = { id: number; date: string; ref: string; amount: number; key: string; reversal?: { reason: string; by: string; date: string } };
type Log = { n: number; tone: 'ok' | 'replay' | 'no'; text: string };
const START: Pay[] = [{ id: 1, date: '2026-10-12', ref: 'JH deposit', amount: 100000, key: 'seed' }];
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const SEG = ['seg-a', 'seg-b', 'seg-c', 'seg-d', 'seg-e'];

export function PaymentTimeline() {
  const uid = useId();
  const [pays, setPays] = useState<Pay[]>(START);
  const [log, setLog] = useState<Log[]>([]);
  const [amount, setAmount] = useState('500.00');
  const [date, setDate] = useState(INV.today);
  const [ref, setRef] = useState('');
  const [key, setKey] = useState('pay-0002');
  const [reversing, setReversing] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [reasonErr, setReasonErr] = useState(false);
  const seq = useRef(2);
  const last = useRef<{ key: string; amount: string } | null>(null);

  const active = pays.filter((p) => !p.reversal);
  const paid = active.reduce((a, p) => a + p.amount, 0);
  const balance = INV.total - paid;
  const status = paid === 0 ? 'Issued' : balance === 0 ? 'Paid' : 'Partially paid';
  const logN = useRef(0);
  const say = (tone: Log['tone'], text: string) => {
    const n = ++logN.current;
    setLog((l) => [{ n, tone, text }, ...l].slice(0, 6));
  };

  const submit = (k: string, amt: string, d: string, r: string) => {
    const cents = parsePrice(amt);
    const kk = k.trim();
    if (!kk) return say('no', 'Refused: an Idempotency-Key is required on every payment.');
    if (cents === null || cents <= 0n) return say('no', 'Refused: enter an amount above zero with at most 2 decimals.');
    const c = Number(cents);
    last.current = { key: kk, amount: amt };
    const seen = pays.find((p) => p.key === kk);
    if (seen) {
      return seen.amount === c
        ? say('replay', `Replayed: key "${kk}" was already used with ${usd(c)}. The first answer comes back and nothing new is recorded, so a double click cannot count twice.`)
        : say('no', `Refused: key "${kk}" was already used with ${usd(seen.amount)}, not ${usd(c)}.`);
    }
    if (d < INV.issued || d > INV.today) return say('no', 'Refused: a payment cannot precede the issue date (Oct 5, 2026) or be dated in the future.');
    if (c > balance) return say('no', `Refused (reason: overpayment): ${usd(c)} is more than the ${usd(balance)} still owed.`);
    seq.current += 1;
    setPays((p) => [...p, { id: p.length + 1, date: d, ref: r.trim() || 'payment', amount: c, key: kk }]);
    say('ok', `Recorded ${usd(c)} dated ${fmtDate(d)}. Balance is now ${usd(balance - c)}.`);
    setKey(`pay-${String(seq.current).padStart(4, '0')}`);
  };

  const confirmReverse = (id: number) => {
    if (reason.trim().length < 3) return setReasonErr(true);
    setPays((p) => p.map((x) => (x.id === id ? { ...x, reversal: { reason: reason.trim(), by: 'Olivia Owner (owner)', date: INV.today } } : x)));
    const p = pays.find((x) => x.id === id)!;
    say('ok', `Reversed ${usd(p.amount)}. It stays in the history with who, when and why; the balance is now ${usd(balance + p.amount)}.`);
    setReversing(null); setReason(''); setReasonErr(false);
  };

  const events = (() => {
    type Ev = { t: string; ord: number; node: React.ReactNode; k: string };
    const e: Ev[] = [{ t: INV.issued, ord: 0, k: 'issued', node: <><span className="ev-title">Issued as {INV.no}</span><span className="ev-meta">Total {usd(INV.total)}. Snapshot frozen: the PDF is drawn from it.</span></> }];
    for (const p of pays) {
      const struck = !!p.reversal;
      e.push({
        t: p.date, ord: 1 + p.id, k: `p${p.id}`,
        node: (
          <>
            <span className={`ev-title ${struck ? 'struck' : ''}`}>Payment {usd(p.amount)}</span>
            <span className="ev-meta">{p.ref}{p.key === 'seed' ? ', card (from the real screen)' : `, key ${p.key}`}</span>
            {!struck && reversing !== p.id && <button type="button" className="btn ghost small" onClick={() => { setReversing(p.id); setReason(''); setReasonErr(false); }}>Reverse<span className="sr-only"> payment of {usd(p.amount)}</span></button>}
            {reversing === p.id && (
              <span className="rev-form">
                <label htmlFor={`${uid}-r${p.id}`}>Reason (kept with the reversal)</label>
                <input id={`${uid}-r${p.id}`} className="fld" aria-invalid={reasonErr} value={reason} onChange={(ev) => setReason(ev.target.value)} placeholder="e.g. card was refunded" />
                {reasonErr && <span className="err">A reason of at least 3 characters is required.</span>}
                <span className="row-btns">
                  <button type="button" className="btn solid small" onClick={() => confirmReverse(p.id)}>Confirm reversal</button>
                  <button type="button" className="btn ghost small" onClick={() => setReversing(null)}>Cancel</button>
                </span>
              </span>
            )}
          </>
        ),
      });
      if (p.reversal) e.push({ t: p.reversal.date, ord: 100 + p.id, k: `r${p.id}`, node: <><span className="ev-title rev">Reversed {usd(p.amount)}</span><span className="ev-meta">Why: {p.reversal.reason}. By {p.reversal.by}. The payment above stays in the history.</span></> });
    }
    return e.sort((a, b) => a.t.localeCompare(b.t) || a.ord - b.ord);
  })();

  const segs = active.map((p, i) => ({ p, left: active.slice(0, i).reduce((a, x) => a + x.amount, 0) }));
  return (
    <div className="station" aria-labelledby={`${uid}-h`}>
      <div className="station-head">
        <p className="station-no" aria-hidden="true">B</p>
        <div>
          <h3 id={`${uid}-h`} className="station-title">One invoice, its payments, and why nothing counts twice</h3>
          <p className="station-lede">{INV.no} for {INV.client}. Record part of the balance, try to pay too much, send the same request twice, then reverse a payment with a reason.</p>
        </div>
      </div>
      <TourLabel className="tour-label" />

      <div className="pay-grid">
        <div className="pay-main">
          <div className="pay-status">
            <span className={`pill ${status === 'Paid' ? 'paid' : status === 'Issued' ? 'issued' : 'part'}`}>{status}</span>
            <dl className="mini">
              <div><dt>Total</dt><dd>{usd(INV.total)}</dd></div>
              <div><dt>Paid</dt><dd>{usd(paid)}</dd></div>
              <div><dt>Balance</dt><dd>{usd(balance)}</dd></div>
            </dl>
          </div>
          <div className="balbar" role="img" aria-label={`${usd(paid)} paid of ${usd(INV.total)}; ${usd(balance)} still owed`}>
            {segs.map(({ p, left }) => <span key={p.id} className={`seg ${SEG[(p.id - 1) % SEG.length]}`} style={{ left: `${(left / INV.total) * 100}%`, width: `${(p.amount / INV.total) * 100}%` }} />)}
          </div>

          <ol className="timeline" aria-label="Invoice history">
            {events.map((ev) => <li key={ev.k} className="ev">{ev.node}<time className="ev-date" dateTime={ev.t}>{fmtDate(ev.t)}</time></li>)}
            {balance > 0 ? <li className="ev open"><span className="ev-title">Still owed {usd(balance)}</span><span className="ev-meta">Due {fmtDate(INV.due)}</span></li> : <li className="ev open done"><span className="ev-title">Settled</span><span className="ev-meta">The balance is {usd(0)}. Any further payment is refused.</span></li>}
          </ol>
        </div>

        <form className="pay-form" onSubmit={(e) => { e.preventDefault(); submit(key, amount, date, ref); }} aria-label="Record a payment">
          <h4 className="steps-title">Record a payment</h4>
          <label>Amount (USD)<input className="fld num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
          <label>Date<input className="fld" type="date" min={INV.issued} max={INV.today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Reference (optional)<input className="fld" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. second instalment" /></label>
          <label>Idempotency-Key<input className="fld mono" value={key} onChange={(e) => setKey(e.target.value)} /></label>
          <div className="row-btns">
            <button type="submit" className="btn solid">Record payment</button>
            <button type="button" className="btn ghost" onClick={() => setAmount((balance / 100).toFixed(2))} disabled={balance === 0}>Fill the balance</button>
          </div>
          <div className="row-btns">
            <button type="button" className="btn ghost" disabled={!last.current} onClick={() => last.current && submit(last.current.key, last.current.amount, date, ref)}>Send the last request again</button>
            <button type="button" className="btn ghost" onClick={() => { setPays(START); setLog([]); setReversing(null); setAmount('500.00'); setKey('pay-0002'); seq.current = 2; last.current = null; }}>Reset</button>
          </div>
          <p className="fine">The dialog in the CRM sends a fresh key per attempt, so a double click or a retry replays the first answer. Overpayment is refused by the service and by a database constraint, so parallel payments cannot exceed the total. Reversal is owner-only. A payment here is a bookkeeping entry, not money collected.</p>
          <ul className="log" aria-live="polite" aria-label="What the system answered">
            {log.length === 0 && <li className="muted">Answers appear here.</li>}
            {log.map((l) => <li key={l.n} className={l.tone}>{l.text}</li>)}
          </ul>
        </form>
      </div>
    </div>
  );
}
