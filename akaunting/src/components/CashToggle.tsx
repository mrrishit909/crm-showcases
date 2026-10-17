'use client';
import { useId, useMemo, useState } from 'react';
import { TourLabel } from '@showcase/kit';
import { AS_OF, BUCKETS, aged, expenses, invoices, paidOf, payments, sum, testInvoices } from '../lib/ledger';
import { usd } from '../lib/money';

const MONTHS = ['2026-09', '2026-10'];

export function CashToggle() {
  const uid = useId();
  const [basis, setBasis] = useState<'cash' | 'invoiced'>('cash');
  const [asOf, setAsOf] = useState(AS_OF);
  const [withTests, setWithTests] = useState(false);

  const list = useMemo(() => (withTests ? [...invoices, ...testInvoices] : invoices), [withTests]);
  const invoiced = sum(list.map((i) => i.total));
  const cash = sum(payments.map((p) => p.amount));
  const spent = sum(expenses.map((e) => e.amount));
  const buckets = useMemo(() => aged(list, asOf), [list, asOf]);
  const owed = sum(buckets.map((b) => b.cents));
  const maxBucket = Math.max(1, ...buckets.map((b) => b.cents));
  const scale = Math.max(invoiced, 1);

  return (
    <div className="station" aria-labelledby={`${uid}-h`}>
      <div className="station-head">
        <p className="station-no" aria-hidden="true">C</p>
        <div>
          <h3 id={`${uid}-h`} className="station-title">Invoiced is not cash: the same ledger, two readings</h3>
          <p className="station-lede">Switch the basis. Cash counts a payment when it is recorded; invoiced counts a bill when it is issued. The gap between them is exactly what the aged-receivables strip adds up.</p>
        </div>
      </div>
      <TourLabel className="tour-label" />

      <div className="cash-controls">
        <div className="seg-toggle" role="radiogroup" aria-label="Basis">
          {(['cash', 'invoiced'] as const).map((b) => (
            <label key={b} className={basis === b ? 'on' : ''}>
              <input type="radio" name={`${uid}-basis`} value={b} checked={basis === b} onChange={() => setBasis(b)} />
              {b === 'cash' ? 'Cash basis' : 'Invoiced'}
            </label>
          ))}
        </div>
        <label className="asof">Aged as of
          <input className="fld" type="date" value={asOf} onChange={(e) => e.target.value && setAsOf(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={withTests} onChange={(e) => setWithTests(e.target.checked)} />
          Include the six $1.00 test invoices left in the screenshot database
        </label>
      </div>

      <div className="cash-grid" data-basis={basis}>
        <div className="cash-hero" aria-live="polite">
          <p className="cash-kicker">{basis === 'cash' ? 'Net cash (received minus expenses)' : `Invoiced (${list.length} invoices). Not cash.`}</p>
          <p className="cash-big" key={basis}>{basis === 'cash' ? usd(cash - spent) : usd(invoiced)}</p>
          {basis === 'cash' ? (
            <p className="fine">{usd(cash)} received on {payments.length} recorded payments, minus {usd(spent)} of {expenses.length} expenses. A recorded payment is a bookkeeping entry, not a bank statement.</p>
          ) : (
            <p className="fine">{usd(invoiced)} billed, {usd(cash)} received, so {usd(invoiced - cash)} is still owed. The aged strip below adds up to {usd(owed)}{owed === invoiced - cash ? ', the same number' : ''} at the date chosen.</p>
          )}
        </div>

        <div className="inv-bars" role="list" aria-label="Invoices, paid part and open part">
          {invoices.map((i) => {
            const paid = paidOf(i.no);
            const counted = basis === 'cash' ? paid : i.total;
            return (
              <div className="inv-row" role="listitem" key={i.no}>
                <span className="inv-name">{i.no.slice(-5)} <span>{i.client}</span></span>
                <span className="bar-track" aria-hidden="true">
                  <span className="bar-open" style={{ width: `${(i.total / scale) * 100}%`, opacity: basis === 'invoiced' ? 1 : 0.28 }} />
                  <span className="bar-paid" style={{ width: `${(paid / scale) * 100}%` }} />
                </span>
                <span className="inv-val">{usd(counted)}<span className="sr-only"> counted on the {basis === 'cash' ? 'cash' : 'invoiced'} basis</span></span>
              </div>
            );
          })}
          {withTests && <p className="fine">Plus six $1.00 invoices, not drawn (too thin to see).</p>}
          <p className="legend"><i className="sw paid" /> paid, counted as cash <i className="sw open" /> issued but unpaid</p>
        </div>

        {basis === 'cash' && (
          <table className="mini-table">
            <caption>Cash received and expenses by month (other months in the range are $0.00 in the dashboard)</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">Cash received</th><th scope="col">Expenses</th></tr></thead>
            <tbody>
              {MONTHS.map((m) => (
                <tr key={m}>
                  <th scope="row">{m}</th>
                  <td>{usd(sum(payments.filter((p) => p.month === m).map((p) => p.amount)))}</td>
                  <td>{usd(sum(expenses.filter((e) => e.month === m).map((e) => e.amount)))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {basis === 'invoiced' && (
          <p className="eq" aria-label="Invoiced minus cash received equals open balances">
            <span>{usd(invoiced)}<small>invoiced</small></span><b aria-hidden="true">&minus;</b>
            <span>{usd(cash)}<small>cash received</small></span><b aria-hidden="true">=</b>
            <span>{usd(invoiced - cash)}<small>still owed</small></span>
          </p>
        )}
      </div>

      <div className="aged">
        <h4 className="steps-title">Aged receivables as of {new Date(`${asOf}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</h4>
        <p className="fine">Unpaid balances of issued and partly paid invoices, by days past the due date. Total {usd(owed)}.</p>
        <ul className="strip">
          {buckets.map((b, i) => (
            <li key={BUCKETS[i]} className={b.cents ? 'has' : ''}>
              <span className="b-name">{BUCKETS[i]}</span>
              <b className="b-amt">{usd(b.cents)}</b>
              <span className="b-cnt">{b.count} {b.count === 1 ? 'invoice' : 'invoices'}</span>
              <span className="b-bar" aria-hidden="true"><span style={{ width: `${(b.cents / maxBucket) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
        <p className="fine">At the screenshot date the real dashboard shows $2,005.06 not yet due (9 invoices) and $1,200.00 at 1-30 days (1 invoice), a total of $3,205.06: tick the test-invoice box to reproduce it. Move the date forward and invoices age into the next bucket.</p>
      </div>
    </div>
  );
}
