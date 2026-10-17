// Drawn from apps/08-idurar/README.md ("How the desk works") and REVIEW.md. Desktop gets one SVG; phones get the same facts as a stacked list.
const T = (props: { x: number; y: number; size?: number; weight?: number; fill?: string; anchor?: 'start' | 'middle'; children: string }) => (
  <text x={props.x} y={props.y} fontSize={props.size ?? 15} fontWeight={props.weight ?? 500} fill={props.fill ?? '#24313f'} textAnchor={props.anchor ?? 'start'} fontFamily="var(--font-body)">{props.children}</text>
);

export default function Architecture() {
  return (
    <>
      <svg viewBox="0 0 960 430" className="hidden h-auto w-full md:block" role="img" aria-label="Architecture. Staff and requesters sign in to the same Next.js app. Staff use staff routes; requesters use portal routes, and a requester who calls a staff route gets a 403. Both route sets go through one service layer that holds the ticket state graph and the actor rules, and that talks to PostgreSQL. The database repeats the state graph and the internal-note rule as triggers and keeps history append-only.">
        <defs>
          <marker id="ar-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1 L9 5 L1 9 z" fill="#d4502f" /></marker>
          <marker id="ar-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1 L9 5 L1 9 z" fill="#2a6b8f" /></marker>
          <marker id="ar-k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1 L9 5 L1 9 z" fill="#24313f" /></marker>
        </defs>
        {/* visitors */}
        <rect x="14" y="48" width="250" height="96" rx="22" fill="#fde6dd" stroke="#24313f" strokeWidth="2" />
        <T x={34} y={85} size={20} weight={700}>Staff</T>
        <T x={34} y={110} size={14}>manager, agents</T>
        <T x={34} y={130} size={14}>sees every ticket and client</T>
        <rect x="14" y="286" width="250" height="96" rx="22" fill="#e1eff6" stroke="#24313f" strokeWidth="2" />
        <T x={34} y={323} size={20} weight={700}>Requester</T>
        <T x={34} y={348} size={14}>belongs to one client</T>
        <T x={34} y={368} size={14}>account made by an operator</T>

        {/* app */}
        <rect x="300" y="8" width="370" height="414" rx="28" fill="none" stroke="#24313f" strokeWidth="2" strokeDasharray="7 6" />
        <T x={318} y={36} size={14} weight={700}>Dovecote: Next.js 16, React 19</T>
        <rect x="324" y="52" width="322" height="76" rx="18" fill="#ffffff" stroke="#d4502f" strokeWidth="2.5" />
        <T x={342} y={80} size={17} weight={700}>Staff routes</T>
        <T x={342} y={104} size={14}>My work, tickets, tasks, team</T>
        <rect x="324" y="302" width="322" height="76" rx="18" fill="#ffffff" stroke="#2a6b8f" strokeWidth="2.5" />
        <T x={342} y={330} size={17} weight={700}>Portal routes</T>
        <T x={342} y={354} size={14}>own tickets, public thread, resolution</T>
        <rect x="324" y="168" width="322" height="92" rx="18" fill="#24313f" />
        <T x={342} y={196} size={17} weight={700} fill="#fff8f0">Service layer</T>
        <T x={342} y={220} size={14} fill="#fff8f0">ticket state graph, who may do what,</T>
        <T x={342} y={240} size={14} fill="#fff8f0">idempotent writes, versioned edits</T>

        {/* database */}
        <rect x="750" y="48" width="196" height="334" rx="28" fill="#ffffff" stroke="#24313f" strokeWidth="2" />
        <T x={768} y={80} size={17} weight={700}>PostgreSQL 16</T>
        <T x={768} y={100} size={14}>through Prisma 7</T>
        <rect x="766" y="124" width="164" height="68" rx="14" fill="#fff6cc" stroke="#d9a400" strokeWidth="2" />
        <T x={778} y={148} size={14} weight={700}>messages</T>
        <T x={778} y={168} size={13}>PUBLIC or INTERNAL</T>
        <rect x="766" y="204" width="164" height="50" rx="14" fill="#fde6dd" />
        <T x={778} y={226} size={13} weight={700}>trigger: state graph</T>
        <T x={778} y={244} size={12}>the same edges again</T>
        <rect x="766" y="266" width="164" height="50" rx="14" fill="#fde6dd" />
        <T x={778} y={288} size={13} weight={700}>trigger: no requester</T>
        <T x={778} y={306} size={12}>internal note, ever</T>
        <rect x="766" y="328" width="164" height="38" rx="14" fill="#e1eff6" />
        <T x={778} y={352} size={13} weight={700}>history: append-only</T>

        {/* arrows */}
        <path d="M264 96 H320" fill="none" stroke="#d4502f" strokeWidth="3" markerEnd="url(#ar-c)" />
        <path d="M264 334 H320" fill="none" stroke="#2a6b8f" strokeWidth="3" markerEnd="url(#ar-s)" />
        <path d="M120 286 V214 Q120 164 172 164 H250 Q290 164 290 124 Q290 112 320 112" fill="none" stroke="#9b1c1c" strokeWidth="2.5" strokeDasharray="6 5" markerEnd="url(#ar-k)" />
        <rect x="132" y="182" width="94" height="30" rx="15" fill="#fde3e3" stroke="#9b1c1c" strokeWidth="1.5" />
        <T x={179} y={202} size={13} weight={700} fill="#7a1212" anchor="middle">403, always</T>
        <path d="M485 128 V168" fill="none" stroke="#d4502f" strokeWidth="3" markerEnd="url(#ar-c)" />
        <path d="M485 302 V260" fill="none" stroke="#2a6b8f" strokeWidth="3" markerEnd="url(#ar-s)" />
        <T x={500} y={288} size={12} weight={600} fill="#2a6b8f">explicit public columns</T>
        <path d="M646 214 H750" fill="none" stroke="#24313f" strokeWidth="3" markerEnd="url(#ar-k)" />
      </svg>

      <ol className="space-y-3 md:hidden">
        {[
          ['Staff or requester signs in', 'NextAuth v4 with JWT sessions. The role is read from the database on every request.', 'border-ink'],
          ['Staff routes', 'My work, tickets, tasks, team. A requester gets a 403 here, always.', 'border-coral-ink'],
          ['Portal routes', 'Own tickets, the public thread and the resolution, selected by explicit public columns.', 'border-sky-ink'],
          ['Service layer', 'The ticket state graph, who may make each change, idempotent writes, versioned edits.', 'border-ink'],
          ['PostgreSQL 16 through Prisma 7', 'Triggers repeat the state graph and refuse a requester’s internal note; assignment and status history are append-only.', 'border-ink'],
        ].map(([h, t, c]) => (
          <li key={h} className={`rounded-2xl border-2 ${c} bg-paper p-4`}>
            <p className="font-display text-[18px] font-bold">{h}</p>
            <p className="mt-1 text-[15px] leading-snug text-ink/85">{t}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
