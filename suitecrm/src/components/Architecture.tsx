import type { ReactNode } from 'react';

function Node({ k, title, children, tone }: { k: string; title: string; children: ReactNode; tone?: 'amber' }) {
  return (
    <li className="pn" data-tone={tone}>
      <span className="pn__k mono">{k}</span>
      <b className="pn__t">{title}</b>
      <span className="pn__d">{children}</span>
    </li>
  );
}

/** Two flows, drawn with plain CSS so they re-flow into a vertical sequence on a phone. Every box restates something the README says. */
export function Architecture() {
  return (
    <div className="arch">
      <figure className="flow" aria-labelledby="flow-a">
        <figcaption id="flow-a"><span className="mono">A</span> A report, from definition to cached result</figcaption>
        <ol className="pipe">
          <Node k="01" title="Definition">Field names, filters, up to two groups, up to four measures, a time range. Checked against the catalogue; every problem is reported at once.</Node>
          <Node k="02" title="Catalogue">Names map to SQL written as constants. Values are bound parameters. Nothing a user sends becomes SQL text.</Node>
          <Node k="03" title="PostgreSQL" tone="amber">One READ ONLY transaction with a statement timeout (3 s by default) and at most 500 groups, plus a grand total row.</Node>
          <Node k="04" title="Cache">Keyed by definition, access scope and workspace data version. Any write retires every cached result.</Node>
        </ol>
      </figure>
      <figure className="flow" aria-labelledby="flow-b">
        <figcaption id="flow-b"><span className="mono">B</span> A business event, from change to effect</figcaption>
        <ol className="pipe">
          <Node k="01" title="Change + outbox">A database trigger writes opportunity.won in the same transaction as the change, on every write path including raw SQL.</Node>
          <Node k="02" title="Relay">Claims pending events with FOR UPDATE SKIP LOCKED, checks the condition against the event as written, creates one run per (workflow, event) or a Skipped run that says why.</Node>
          <Node k="03" title="Jobs and leases" tone="amber">One job per step. A lease marks the claim; a dead worker&apos;s lease expires and another worker takes over. Failures retry at 30 s, 2 min, 10 min, 1 h, then dead-letter.</Node>
          <Node k="04" title="Idempotent effects">A task is unique per (run, step). One delivery row per recipient, never resent once SENT. The one open window is a crash between SMTP accept and SENT.</Node>
        </ol>
      </figure>
    </div>
  );
}
