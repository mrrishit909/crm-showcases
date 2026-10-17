import { Reveal } from '@showcase/kit';

// Hand-drawn from the CRM's README and REVIEW facts. Nodes: [x, y, w, h, title, line 1, line 2].
const NODES: [number, number, number, number, string, string, string][] = [
  [24, 40, 220, 84, 'Browser UI', 'Next.js 16, React 19', 'tables, split pane, palette'],
  [24, 236, 220, 84, 'Any API client', 'Authorization: Bearer kst_...', 'scoped, revocable key'],
  [330, 120, 270, 130, 'Web app and /api/v1', 'NextAuth v4 sessions (JWT)', 'zod validation, cursor pagination', ],
  [700, 40, 236, 100, 'PostgreSQL 16', 'Prisma 7: records, key hashes,', 'audit events, webhook outbox'],
  [700, 214, 236, 76, 'Worker', 'reads the outbox, retries with', 'backoff, writes the attempt log'],
  [700, 364, 236, 76, 'Your endpoint', 'verifies HMAC-SHA256 signature,', 'de-duplicates on event id'],
];
// Edges as paths (drawn with pathLength=1 for the draw-in).
const EDGES = [
  'M244 82 H287 V170 H330', // browser -> app
  'M244 278 H287 V200 H330', // client -> app
  'M600 170 H650 V90 H700', // app -> postgres
  'M818 140 V214', // postgres -> worker
  'M818 290 V364', // worker -> receiver
];

export default function Diagram() {
  return (
    <>
    <Reveal className="dg">
      <svg viewBox="0 0 960 460" role="img" aria-label="Architecture. A browser UI and any API client both call the Next.js web app and its versioned REST API. The app reads and writes PostgreSQL through Prisma. A worker reads the webhook outbox in PostgreSQL and delivers signed requests, with retries and an attempt log, to your endpoint." className="dg-svg">
        <defs>
          <marker id="dg-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0 L8 4 L0 8" fill="none" stroke="#2f5bff" strokeWidth="1.5" />
          </marker>
        </defs>
        {EDGES.map((d, i) => (
          <path key={d} d={d} className="dg-edge" markerEnd="url(#dg-arrow)" pathLength={1} style={{ transitionDelay: `${i * 160}ms` }} />
        ))}
        {NODES.map(([x, y, w, h, t, a, b], i) => (
          <g key={t} className="dg-node" style={{ transitionDelay: `${i * 90}ms` }}>
            <rect x={x} y={y} width={w} height={h} />
            <text x={x + 16} y={y + 28} className="dg-t">{t}</text>
            <text x={x + 16} y={y + 52} className="dg-s">{a}</text>
            <text x={x + 16} y={y + 70} className="dg-s">{b}</text>
          </g>
        ))}
      </svg>
    </Reveal>
    <ol className="dg-flow" aria-label="Request path, step by step">
      {NODES.map(([, , , , t, a, b]) => (
        <li key={t}><strong>{t}</strong><span>{a} · {b}</span></li>
      ))}
    </ol>
    </>
  );
}
