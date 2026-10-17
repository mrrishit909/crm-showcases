/** Original architecture diagram; every box and arrow is stated in apps/09-wukong/README.md. Horizontal from md up, vertical on phones. */
const NODES = [
  { t: 'Browser', a: 'signed-in users', b: 'owner, managers, agents' },
  { t: 'Web app', a: 'Next.js 16, React 19', b: 'sessions re-read in DB' },
  { t: 'PostgreSQL 16', a: 'org, leads, consent', b: 'visibility and job queue', hub: true },
  { t: 'Worker', a: 'a separate process', b: 'claims jobs with a lease' },
  { t: 'Mail sink', a: 'local SMTP only', b: 'Mailpit in development' },
];

export function ArchDiagram() {
  const W = 196, H = 96, GX = 40;
  const hw = NODES.length * W + (NODES.length - 1) * GX;
  const vw = 300, vh = NODES.length * H + (NODES.length - 1) * 40;
  const box = (x: number, y: number, n: (typeof NODES)[number], key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={key.startsWith('v') ? vw : W} height={H} rx={16} fill={n.hub ? '#1f2e3c' : '#18232e'} stroke={n.hub ? '#f2b705' : '#4cc9a7'} strokeWidth={n.hub ? 2 : 1.4} />
      <text x={x + 16} y={y + 30} fill="#eef2f6" fontSize={19} fontWeight={700} fontFamily="var(--font-display)">{n.t}</text>
      <text x={x + 16} y={y + 55} fill="#a9b7c5" fontSize={13.5} fontFamily="var(--font-body)">{n.a}</text>
      <text x={x + 16} y={y + 75} fill="#a9b7c5" fontSize={13.5} fontFamily="var(--font-body)">{n.b}</text>
    </g>
  );
  const arrow = (x1: number, y1: number, x2: number, y2: number, both: boolean, key: string) => (
    <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4cc9a7" strokeWidth={1.6} markerEnd="url(#ah)" markerStart={both ? 'url(#ah)' : undefined} />
  );
  return (
    <>
      <svg role="img" aria-label="Architecture: browser to web app to PostgreSQL; the worker reads and writes PostgreSQL and sends mail to a local SMTP sink" viewBox={`0 0 ${hw} ${H + 8}`} className="hidden h-auto w-full md:block">
        <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4cc9a7" /></marker></defs>
        {NODES.map((n, i) => box(i * (W + GX), 4, n, `h${i}`))}
        {NODES.slice(0, -1).map((_, i) => arrow(i * (W + GX) + W + 4, 4 + H / 2, (i + 1) * (W + GX) - 4, 4 + H / 2, i < 3, `ha${i}`))}
      </svg>
      <svg role="img" aria-label="Architecture, stacked: browser, web app, PostgreSQL, worker, local mail sink" viewBox={`0 0 ${vw} ${vh + 8}`} className="mx-auto h-auto w-full max-w-sm md:hidden">
        <defs><marker id="ahv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4cc9a7" /></marker></defs>
        {NODES.map((n, i) => box(0, 4 + i * (H + 40), n, `v${i}`))}
        {NODES.slice(0, -1).map((_, i) => (
          <line key={`va${i}`} x1={vw / 2} y1={4 + i * (H + 40) + H + 3} x2={vw / 2} y2={4 + (i + 1) * (H + 40) - 3} stroke="#4cc9a7" strokeWidth={1.6} markerEnd="url(#ahv)" markerStart={i < 3 ? 'url(#ahv)' : undefined} />
        ))}
      </svg>
    </>
  );
}
