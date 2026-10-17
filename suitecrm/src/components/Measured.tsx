'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { META, MIXED, ROWS, SOURCE_FILES } from '../lib/measured';

type Tab = 'all' | 'list' | 'report';
type Metric = 'conc' | 'seq';
const CAVEATS = [
  'One laptop runs the application, the load generator and (in a VM) PostgreSQL. This is evidence that the bounded queries are indexed and the reports finish quickly at this size, not a capacity claim.',
  '100,000 contacts, 10,000 accounts and 30,000 opportunities in one workspace. Report time grows with the number of rows the time range and filters select; the 3 s timeout and the 500-group limit are what bound a bad definition.',
  'Text search plans can change between runs for a rare term (trigram bitmap or an ordered index walk with a filter); see explain.txt for the plan of THIS run.',
  'The per-user API rate limit was raised for the run; rate limiting itself is covered by the integration tests, not this benchmark.',
  'Warm numbers only. A cold cache after a restart is slower for the first requests.',
];
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });
const worst = (kind: string) => Math.max(...ROWS.filter((r) => r.kind === kind).map((r) => r.concP95));

export function Measured() {
  const [tab, setTab] = useState<Tab>('all');
  const [metric, setMetric] = useState<Metric>('conc');
  const list = useRef<HTMLUListElement>(null);
  const shown = ROWS.filter((r) => tab === 'all' || r.kind === tab);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(el.querySelectorAll('.bar__fill'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.out', stagger: 0.02, transformOrigin: '0 50%', clearProps: 'transform' });
    });
    return () => mm.revert();
  }, [tab, metric]);

  return (
    <div className="meas">
      <p className="meas__src">
        Source: <span className="mono">{SOURCE_FILES}</span>, generated {META.generatedAt.slice(0, 10)} at commit <span className="mono">{META.commit}</span>. Numbers are copied, not rounded up or extrapolated.
      </p>

      <dl className="facts">
        <div><dt>Dataset</dt><dd className="mono">{META.dataset.contacts.toLocaleString('en-US')} contacts, {META.dataset.accounts.toLocaleString('en-US')} accounts, {META.dataset.opportunities.toLocaleString('en-US')} opportunities, one workspace</dd></div>
        <div><dt>Load</dt><dd className="mono">{META.clients} concurrent clients</dd></div>
        <div><dt>Where</dt><dd>{META.hardware}. {META.note}</dd></div>
        <div><dt>Cache</dt><dd>Warm. Reports were computed by PostgreSQL on every request, except the one row marked cached.</dd></div>
      </dl>

      <ul className="big" aria-label="Headline results">
        <li><b className="mono">{fmt(worst('list'))} ms</b><span>worst list or search p95 across {ROWS.filter((r) => r.kind === 'list').length} scenarios, target 500 ms</span></li>
        <li><b className="mono">{fmt(worst('report'))} ms</b><span>worst report p95 across {ROWS.filter((r) => r.kind === 'report').length} scenarios, target 3,000 ms</span></li>
        <li><b className="mono">{MIXED.requests.toLocaleString('en-US')}</b><span>requests in {MIXED.seconds} s, {MIXED.throughputRps} per second, {MIXED.errors} errors (one in ten a report)</span></li>
      </ul>

      <div className="meas__bar">
        <div className="seg" role="group" aria-label="Which scenarios">
          {([['all', 'All 20'], ['list', 'Lists and search'], ['report', 'Reports']] as const).map(([id, l]) => (
            <button key={id} type="button" className="seg__b" aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Which measurement">
          {([['conc', 'p95, 20 clients at once'], ['seq', 'p95, one client at a time']] as const).map(([id, l]) => (
            <button key={id} type="button" className="seg__b" aria-pressed={metric === id} onClick={() => setMetric(id)}>{l}</button>
          ))}
        </div>
      </div>
      <p className="hint">Each bar is the p95 as a share of that scenario&apos;s own target (500 ms for lists, 3,000 ms for reports), so the empty part of the track is headroom under the target, not unused capacity.</p>

      <ul className="bars bars--meas" ref={list} aria-label="Measured p95 per scenario">
        {shown.map((r) => {
          const v = metric === 'conc' ? r.concP95 : r.seqP95;
          return (
            <li key={r.name} className="bar" data-kind={r.kind}>
              <span className="bar__l">{r.name}<span className="bar__s mono"> {r.rows} row{r.rows === 1 ? '' : 's'}, {fmt(r.rps)} req/s, {r.errors} errors</span></span>
              <span className="bar__t"><span className="bar__fill" style={{ width: `${Math.max(1.5, (v / r.targetMs) * 100)}%` }} /></span>
              <span className="bar__v mono">{fmt(v)} ms <span className="bar__tg">of {r.targetMs.toLocaleString('en-US')}</span></span>
            </li>
          );
        })}
      </ul>

      <div className="mixed">
        <h4>Mixed workload, {MIXED.clients} clients for {MIXED.seconds} s</h4>
        <table className="table table--small">
          <thead><tr><th scope="col">Requests</th><th scope="col" className="num">Count</th><th scope="col" className="num">p50 ms</th><th scope="col" className="num">p95 ms</th><th scope="col" className="num">p99 ms</th></tr></thead>
          <tbody>
            <tr><th scope="row">Lists</th><td className="num mono">{MIXED.lists.n.toLocaleString('en-US')}</td><td className="num mono">{MIXED.lists.p50}</td><td className="num mono">{MIXED.lists.p95}</td><td className="num mono">{MIXED.lists.p99}</td></tr>
            <tr><th scope="row">Reports</th><td className="num mono">{MIXED.reports.n.toLocaleString('en-US')}</td><td className="num mono">{MIXED.reports.p50}</td><td className="num mono">{MIXED.reports.p95}</td><td className="num mono">{MIXED.reports.p99}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="caveats">
        <h4>Read before quoting these numbers</h4>
        <ul className="plain">{CAVEATS.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
    </div>
  );
}
