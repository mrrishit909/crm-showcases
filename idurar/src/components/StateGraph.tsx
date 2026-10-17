'use client';
import { motion } from 'motion/react';
import { PEOPLE, STATUS_LABEL, TICKET_EDGES, transitionRefusal, type PersonId, type Status, type Ticket } from '../lib/desk';

const W = 122;
const H = 44;
const C: Record<Status, [number, number]> = { OPEN: [64, 112], IN_PROGRESS: [236, 112], WAITING: [236, 244], RESOLVED: [410, 178], REOPENED: [490, 50] };

// hand-placed paths for each edge of TICKET_EDGES, keyed "from>to"
const PATH: Record<string, string> = {
  'OPEN>IN_PROGRESS': 'M128 112 H170',
  'IN_PROGRESS>WAITING': 'M218 133 V223',
  'WAITING>IN_PROGRESS': 'M254 223 V133',
  'IN_PROGRESS>RESOLVED': 'M300 120 C340 120 350 160 354 168',
  'WAITING>RESOLVED': 'M300 238 C340 238 350 200 354 190',
  'RESOLVED>REOPENED': 'M430 156 C450 120 470 100 482 76',
  'REOPENED>IN_PROGRESS': 'M434 44 C340 0 270 20 250 90',
};
const REQUESTER_EDGE = 'RESOLVED>REOPENED';

/** The ticket graph from the app, drawn once. The marker sits on the current state; edges the chosen actor may take right now glow. */
export default function StateGraph({ ticket, actor }: { ticket: Ticket | null; actor: PersonId }) {
  const cur = ticket?.status ?? null;
  const open = new Set<string>();
  if (ticket) for (const to of TICKET_EDGES[ticket.status]) if (transitionRefusal(actor, ticket, to) === null) open.add(`${ticket.status}>${to}`);
  const statuses = Object.keys(C) as Status[];
  const list = ticket
    ? `${PEOPLE[actor].short} can currently ${open.size ? `move it to ${[...open].map((k) => STATUS_LABEL[k.split('>')[1] as Status]).join(' or ')}` : 'not move it anywhere'}.`
    : 'No ticket has been filed yet.';
  return (
    <figure className="m-0">
      <svg viewBox="0 0 560 290" className="block h-auto w-full" role="img" aria-label={`Ticket state graph. Open to In progress. In progress to and from Waiting. In progress or Waiting to Resolved. Resolved to Reopened, which only the requester or a manager can do. Reopened to In progress. ${cur ? `The ticket is ${STATUS_LABEL[cur]}. ` : ''}${list}`}>
        <defs>
          {(['ink', 'coral', 'sky'] as const).map((n) => (
            <marker key={n} id={`ah-${n}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1 L9 5 L1 9 z" fill={n === 'ink' ? '#b9aea0' : n === 'coral' ? '#d4502f' : '#2a6b8f'} />
            </marker>
          ))}
        </defs>
        {Object.keys(PATH).map((k) => {
          const live = open.has(k);
          const req = k === REQUESTER_EDGE;
          const col = live ? (req ? '#2a6b8f' : '#d4502f') : '#cfc4b6';
          return (
            <motion.path
              key={k}
              d={PATH[k]}
              fill="none"
              strokeLinecap="round"
              markerEnd={`url(#ah-${live ? (req ? 'sky' : 'coral') : 'ink'})`}
              animate={{ stroke: col, strokeWidth: live ? 3.5 : 2 }}
              strokeDasharray={req && !live ? '5 5' : undefined}
              transition={{ duration: 0.35 }}
            />
          );
        })}
        {statuses.map((s) => {
          const [x, y] = C[s];
          const on = s === cur;
          return (
            <g key={s}>
              <motion.rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx={H / 2} animate={{ fill: on ? '#24313f' : '#ffffff', stroke: on ? '#24313f' : '#d8cdbd' }} strokeWidth={2} transition={{ duration: 0.3 }} />
              <text x={x} y={y + 6.5} textAnchor="middle" fontSize="18" fontWeight="600" fontFamily="var(--font-display)" fill={on ? '#fff8f0' : '#24313f'}>
                {STATUS_LABEL[s]}
              </text>
            </g>
          );
        })}
        {cur ? (
          <motion.g initial={false} animate={{ x: C[cur][0] - W / 2 + 8, y: C[cur][1] - H / 2 - 12 }} transition={{ type: 'spring', stiffness: 170, damping: 18 }} aria-hidden="true">
            {/* a small dove: round body, wing, beak */}
            <circle r="11" cx="11" cy="11" fill="#ee6c4d" stroke="#fff8f0" strokeWidth="2.5" />
            <path d="M5 13 C9 5 15 6 18 10 C14 9 10 11 5 13 z" fill="#fff8f0" />
            <path d="M21 10 L26 11.5 L21 13 z" fill="#24313f" />
            <circle cx="15.5" cy="8.5" r="1.1" fill="#24313f" />
          </motion.g>
        ) : (
          <text x="280" y="285" textAnchor="middle" fontSize="13" fill="#5e6772">No ticket yet: the requester files one first</text>
        )}
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink/75">
        <span className="inline-flex items-center gap-2"><i className="inline-block h-[3px] w-6 rounded bg-coral-ink" aria-hidden="true" />assigned agent or a manager</span>
        <span className="inline-flex items-center gap-2"><i className="inline-block h-[3px] w-6 rounded border-t-[3px] border-dashed border-sky-ink" aria-hidden="true" />only the requester or a manager (reopen)</span>
        <span className="sr-only" role="status">{list}</span>
      </figcaption>
    </figure>
  );
}
