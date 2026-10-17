import { Reveal } from '@showcase/kit';
import { config } from '../site.config';

const NODES = [
  { k: 'Browser', t: 'Next.js 16 and React 19', d: 'Pages and navigation. Links and buttons a role may not use are not rendered.' },
  { k: 'REST /api/v1', t: 'Session cookie, same-origin writes', d: 'Errors come back as one shape: code, message, details, requestId. Refusals say why.' },
  { k: 'Policy evaluator', t: 'One module', d: 'Lists, details, writes, exports, bulk actions and the routing console all ask it. Grants are re-read from PostgreSQL on every request.' },
  { k: 'Services', t: 'Routing, leads, access', d: 'Routing locks every candidate team row in id order inside the lead\'s transaction, then decides.' },
  { k: 'PostgreSQL 16', t: 'Prisma 7, triggers', d: 'Nine CHECKs, a read-only permission catalogue, append-only assignment events, a last-owner trigger.' },
];

function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="conn-line" d="M4 20H33" pathLength={1} />
      <path className="conn-head" d="M28 14l7 6-7 6" />
    </svg>
  );
}

export function Built() {
  return (
    <div className="built">
      <Reveal as="ol" className="flow">
        {NODES.map((n, i) => (
          <li key={n.k} style={{ ['--i' as string]: i }}>
            <div className="fnode">
              <span className="mono k">{n.k}</span>
              <strong>{n.t}</strong>
              <p>{n.d}</p>
            </div>
            {i < NODES.length - 1 ? <Arrow /> : null}
          </li>
        ))}
      </Reveal>
      <Reveal className="tiers">
        <div><span className="mono">UI</span><p>Hides what a role cannot do. Convenience, not protection.</p></div>
        <div><span className="mono">Evaluator</span><p>Decides every request: 404 when you cannot read a record, 403 when you can read but not change it.</p></div>
        <div><span className="mono">Database</span><p>Refuses what must never happen on any path: editing the assignment log, removing the last owner, writing the permission catalogue.</p></div>
      </Reveal>
      <ul className="stack" aria-label="Stack">
        {config.stack.map((s) => <li key={s} className="mono">{s}</li>)}
      </ul>
    </div>
  );
}
