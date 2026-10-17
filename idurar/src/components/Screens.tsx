'use client';
import { useEffect, useId, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { asset } from '@showcase/kit';
import manifest from '../../public/shots/manifest.json';

type Device = 'desktop' | 'tablet' | 'mobile';
const DEVICES: { id: Device; label: string }[] = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'tablet', label: 'Tablet' },
  { id: 'mobile', label: 'Phone' },
];

const PAGES: { id: string; side: 'Staff' | 'Requester portal'; title: string; alt: string; caption: string }[] = [
  {
    id: 'tickets', side: 'Staff', title: 'Tickets',
    alt: 'The staff Tickets page: a table of five demo tickets with client, status, priority, assignee and due columns, above it a search box and filters for status, assignee, priority and overdue.',
    caption: 'The staff queue, opened as the manager (Marta Manager). Five demo tickets in four states: In progress, Resolved, Waiting and Open. Ticket #5 reads "Overdue, due 3 hours ago", #3 reads "Waiting for requester" and #2 is unassigned. Filters cover status, assignee, priority and overdue.',
  },
  {
    id: 'ticket', side: 'Staff', title: 'A ticket, staff side',
    alt: 'Staff page for ticket #1. A conversation with the requester message, a reply labelled Sent to the requester, and a yellow note labelled Internal note: staff only. Assign, Wait for requester and Resolve controls sit above; a linked task and the history are below.',
    caption: 'Ticket #1 as staff see it. The requester’s message, a reply marked "Sent to the requester", and the yellow note marked "Internal note: staff only". The header holds Assigned to, Wait for requester and Resolve. Below: one linked task, then the status and assignment history.',
  },
  {
    id: 'mywork', side: 'Staff', title: 'My work',
    alt: 'The My work page for the manager account: four counters showing 0 open tickets, 0 open tasks, 0 overdue and 1 unassigned ticket, and an empty state reading Nothing assigned to you.',
    caption: 'My work, opened by the manager. Marta has nothing assigned, so this capture is the empty state: three zeros and one unassigned ticket open for anyone to take. The populated, overdue-first list is the interactive one above.',
  },
  {
    id: 'tasks', side: 'Staff', title: 'Tasks',
    alt: 'The Tasks page: five demo tasks with linked ticket or client, status, assignee, due date and Start, Done and Take buttons. One task is marked overdue since Oct 15, 2026.',
    caption: 'Tasks. Five demo tasks with Start and Done actions (and Take for the unassigned one). One is "Overdue since Oct 15, 2026"; one links to Ticket #1.',
  },
  {
    id: 'team', side: 'Staff', title: 'Team and workload',
    alt: 'The Team and workload page: three summary counters, a workload table of open and overdue tickets and tasks per person, and a people-and-roles table with role selectors and Save role buttons.',
    caption: 'Team and workload, manager only. Open and overdue tickets and tasks per person (Eli has one overdue ticket, Ana one overdue task), and role controls for existing accounts. Accounts themselves are created by an operator, as the note on the page says.',
  },
  {
    id: 'portal', side: 'Requester portal', title: 'My requests',
    alt: 'The requester portal list headed My requests, with two requests: number 4 Resolved and number 3 Waiting, and a New request button.',
    caption: 'The requester portal, signed in as Rob Requester. "My requests" lists two requests, #4 Resolved and #3 Waiting. A requester has no staff screens: the desktop sidebar offers only My requests and My account.',
  },
  {
    id: 'portal-ticket', side: 'Requester portal', title: 'A ticket, requester side',
    alt: 'Requester page for resolved ticket #4: the resolution text under How it was resolved, the requester’s own message, a progress list, and a button reading This is not fixed: reopen.',
    caption: 'Ticket #4 as its requester sees it: the status, the resolution ("How it was resolved"), the requester’s own message, and a progress list. The reopen button is the requester’s edge of the state graph. No internal note, task or assignee name appears on this page.',
  },
];

export default function Screens() {
  const uid = useId();
  const [page, setPage] = useState('ticket');
  const [dev, setDev] = useState<Device>('desktop');
  // start with the capture size that matches this screen (the choice stays the visitor's afterwards)
  useEffect(() => setDev(window.innerWidth < 640 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop'), []);
  const p = PAGES.find((x) => x.id === page) ?? PAGES[0];
  const m = manifest.find((x) => x.page === page && x.device === dev)!;
  const frame = dev === 'mobile' ? 'mx-auto w-[min(100%,390px)]' : dev === 'tablet' ? 'mx-auto w-[min(100%,768px)]' : 'w-full';
  const btn = (on: boolean) => `min-h-[44px] rounded-full border-2 px-4 text-left text-[15px] font-semibold transition-colors ${on ? 'border-ink bg-ink text-cream' : 'border-line bg-paper text-ink hover:border-ink'}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          {(['Staff', 'Requester portal'] as const).map((side) => (
            <div key={side} role="group" aria-labelledby={`${uid}-${side[0]}`}>
              <p id={`${uid}-${side[0]}`} className={`mb-2 font-display text-[13px] font-bold uppercase tracking-[0.14em] ${side === 'Staff' ? 'text-coral-ink' : 'text-sky-ink'}`}>{side === 'Staff' ? 'Staff screens' : 'Requester portal'}</p>
              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
                {PAGES.filter((x) => x.side === side).map((x) => (
                  <button key={x.id} type="button" aria-pressed={x.id === page} onClick={() => setPage(x.id)} className={btn(x.id === page)}>{x.title}</button>
                ))}
              </div>
            </div>
          ))}
          <div role="group" aria-labelledby={`${uid}-dev`}>
            <p id={`${uid}-dev`} className="mb-2 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-ink/70">Capture size</p>
            <div className="inline-flex rounded-full border-2 border-ink p-0.5">
              {DEVICES.map((x) => (
                <button key={x.id} type="button" aria-pressed={x.id === dev} onClick={() => setDev(x.id)} className={`min-h-[40px] rounded-full px-3.5 text-[14px] font-semibold ${x.id === dev ? 'bg-ink text-cream' : 'text-ink hover:bg-coral-tint'}`}>{x.label}</button>
              ))}
            </div>
          </div>
        </div>

        <figure className="m-0 min-w-0">
          <div className="overflow-hidden rounded-3xl border-2 border-ink bg-paper p-2 shadow-[8px_8px_0_var(--accent-2)] sm:p-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${page}-${dev}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className={frame}>
                {/* a plain img on purpose: static export, already-optimised WebP, intrinsic size from the manifest so layout never jumps */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(`/shots/${m.file}`)} alt={p.alt} width={m.width} height={m.height} loading="lazy" decoding="async" className="block h-auto w-full rounded-xl border border-line" />
              </motion.div>
            </AnimatePresence>
          </div>
          <figcaption className="mt-4 max-w-[72ch] text-[15.5px] leading-relaxed text-ink/90">
            <strong className="font-display text-[17px]">{p.title}.</strong> {p.caption}{' '}
            <span className="text-ink/75">Captured at {m.width} by {m.height} pixels, {m.device}. </span>
            <a className="font-semibold text-coral-ink underline underline-offset-4" href={asset(`/shots/${m.file}`)} target="_blank" rel="noopener noreferrer">Open this capture at full size<span className="sr-only"> (new tab)</span></a>
          </figcaption>
        </figure>
      </div>
      <p className="mt-8 max-w-[78ch] rounded-2xl border-2 border-dashed border-line bg-paper px-4 py-3 text-[14.5px] leading-relaxed text-ink/85">
        Every capture is a real screenshot of the running app, unedited and uncropped, using the demo company &ldquo;Bramble Street Support&rdquo; and synthetic data. Staff pages were taken signed in as the manager; portal pages as a requester. The app&apos;s own end-to-end tests also create tickets and tasks whose names start with &ldquo;Journey&rdquo; or &ldquo;Concurrent&rdquo;. If one of those rows appears in a capture, it is left in rather than cropped out.
      </p>
    </MotionConfig>
  );
}
