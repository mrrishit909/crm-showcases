'use client';
import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TourLabel } from '@showcase/kit';
import { PEOPLE, STATUS_LABEL, fmtClock, myWork, taskDueText, ticketDueText, type Action, type Desk, type PersonId, type Priority, type Task, type Ticket } from '../lib/desk';

const btn = 'inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-ink bg-paper px-3.5 text-[14px] font-semibold leading-tight text-ink transition-colors hover:bg-coral-tint';
const PRIO: Record<Priority, string> = { LOW: 'Low', NORMAL: 'Normal', HIGH: 'High', URGENT: 'Urgent' };
const WHO: PersonId[] = ['eli', 'ana', 'marta'];

function Stat({ label, value, sub, hot }: { label: string; value: number; sub?: string; hot?: boolean }) {
  return (
    <div className={`rounded-2xl border-2 p-3 ${hot ? 'border-coral-ink bg-coral-tint' : 'border-ink bg-paper'}`}>
      <p className="text-[13px] text-ink/80">{label}</p>
      <motion.p key={value} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-[34px] font-bold leading-none">{value}</motion.p>
      {sub ? <p className="mt-1 text-[12px] text-ink/75">{sub}</p> : null}
    </div>
  );
}

export default function MyWork({ d, now, setNow, onAct }: { d: Desk; now: number; setNow: (h: number) => void; onAct: (actor: PersonId, a: Action) => void }) {
  const uid = useId();
  const [who, setWho] = useState<PersonId>('eli');
  const w = myWork(d, who, now);
  const isAgent = PEOPLE[who].role === 'agent';

  const ticketButtons = (t: Ticket) => {
    const go = (to: 'IN_PROGRESS' | 'WAITING') => () => onAct(who, { t: 'move', no: t.no, to });
    if (t.status === 'IN_PROGRESS') return <button type="button" className={btn} onClick={go('WAITING')}>Wait for requester</button>;
    if (t.status === 'WAITING') return <button type="button" className={btn} onClick={go('IN_PROGRESS')}>Back to work</button>;
    return <button type="button" className={btn} onClick={go('IN_PROGRESS')}>Start work</button>;
  };
  const taskButtons = (k: Task) => (
    <>
      {k.status === 'TODO' ? <button type="button" className={btn} onClick={() => onAct(who, { t: 'taskTo', id: k.id, to: 'DOING' })}>Start</button> : <button type="button" className={btn} onClick={() => onAct(who, { t: 'taskTo', id: k.id, to: 'TODO' })}>Back to to do</button>}
      <button type="button" className={btn} onClick={() => onAct(who, { t: 'taskTo', id: k.id, to: 'DONE' })}>Done</button>
    </>
  );

  return (
    <div>
      <TourLabel className="mb-6 inline-flex items-start gap-2 rounded-xl border-2 border-dashed border-coral-ink bg-paper px-3 py-2 text-[14px] font-medium text-coral-ink">
        Product tour: illustrative, uses synthetic data, and runs only in this page. This list shares its data with the journey above: whatever you assign there lands here.
      </TourLabel>

      <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-end">
        <div role="group" aria-labelledby={`${uid}-who`}>
          <p id={`${uid}-who`} className="mb-2 font-display text-[15px] font-semibold uppercase tracking-[0.12em] text-ink/70">Whose desk</p>
          <div className="flex flex-wrap gap-2">
            {WHO.map((p) => (
              <button key={p} type="button" aria-pressed={p === who} onClick={() => setWho(p)} className={`min-h-[44px] rounded-full border-2 px-4 text-[15px] font-semibold transition-colors ${p === who ? 'border-ink bg-ink text-cream' : 'border-line bg-paper hover:border-ink'}`}>
                {PEOPLE[p].short} <span className={`text-[12px] font-normal ${p === who ? 'text-cream/80' : 'text-ink/70'}`}>{PEOPLE[p].role}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-paper p-3">
          <label htmlFor={`${uid}-clock`} className="flex flex-wrap items-baseline justify-between gap-x-4 text-[14px] font-semibold">
            <span>Move the tour clock</span>
            <span className="font-display text-[18px] font-bold" aria-live="polite">{fmtClock(now)}{now ? ` (+${now} h)` : ''}</span>
          </label>
          <div className="flex items-center gap-3">
            <input id={`${uid}-clock`} type="range" min={0} max={96} step={1} value={now} onChange={(e) => setNow(Number(e.target.value))} className="roost-range h-11 flex-1" />
            <button type="button" className={btn} onClick={() => setNow(0)} disabled={now === 0}>Back to start</button>
          </div>
          <p className="text-[12.5px] text-ink/75">Overdue means: not resolved, not waiting for the requester, past due (tasks: due date before today). Push the clock and watch rows flip; set a ticket to Waiting and its flag goes away.</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="My open tickets" value={w.openTickets} />
        <Stat label="My open tasks" value={w.openTasks} />
        <Stat label="Overdue" value={w.overdue} sub="tickets past due, tasks past their date" hot={w.overdue > 0} />
        <Stat label="Unassigned tickets" value={w.unassigned.length} sub="open for anyone to take" />
      </div>

      <section aria-labelledby={`${uid}-list`} className="mt-5">
        <h3 id={`${uid}-list`} className="font-display text-[22px] font-bold">{PEOPLE[who].name}&apos;s work, overdue first</h3>
        {w.items.length === 0 ? (
          <div className="mt-3 rounded-3xl border-2 border-dashed border-line bg-paper px-4 py-10 text-center">
            <p className="font-display text-[20px] font-bold">Nothing assigned to you</p>
            <p className="mx-auto mt-1 max-w-md text-[14.5px] text-ink/75">Take an unassigned ticket, or ask a manager to assign you some work.</p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            <AnimatePresence initial={false} mode="popLayout">
              {w.items.map((i) => {
                const key = i.kind === 'ticket' ? `t${i.ticket.no}` : `k${i.task.id}`;
                return (
                  <motion.li key={key} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: 40 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className={`relative grid gap-2 overflow-hidden rounded-2xl border-2 bg-paper py-3 pl-5 pr-3 md:grid-cols-[1fr_auto] md:items-center ${i.overdue ? 'border-coral-ink' : 'border-line'}`}>
                    <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-2 ${i.overdue ? 'bg-coral' : 'bg-sky/50'}`} />
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink/75">
                        <span className="font-display text-[12px] font-bold uppercase tracking-[0.1em]">{i.kind === 'ticket' ? `Ticket #${i.ticket.no}` : 'Task'}</span>
                        <span>{i.kind === 'ticket' ? i.ticket.client : [i.task.client, i.task.ticketNo ? `ticket #${i.task.ticketNo}` : null].filter(Boolean).join(', ') || 'no client'}</span>
                        <span>{PRIO[i.kind === 'ticket' ? i.ticket.priority : i.task.priority]} priority</span>
                        <span className="rounded-full bg-ink/10 px-2 py-0.5 font-semibold text-ink">{i.kind === 'ticket' ? STATUS_LABEL[i.ticket.status] : i.task.status === 'TODO' ? 'To do' : 'Doing'}</span>
                      </p>
                      <p className="mt-0.5 text-[16px] font-semibold leading-snug">{i.kind === 'ticket' ? i.ticket.subject : i.task.title}</p>
                      <p className={`mt-0.5 text-[14px] ${i.overdue ? 'font-bold text-[#9b1c1c]' : 'text-ink/80'}`}>
                        {i.overdue ? <span aria-hidden="true">{'▲ '}</span> : null}
                        {i.kind === 'ticket' ? ticketDueText(i.ticket, now) : taskDueText(i.task, now)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">{i.kind === 'ticket' ? ticketButtons(i.ticket) : taskButtons(i.task)}</div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <section aria-labelledby={`${uid}-un`} className="mt-6 rounded-2xl border-2 border-line bg-paper p-4">
        <h3 id={`${uid}-un`} className="font-display text-[17px] font-bold">Open for anyone to take</h3>
        {w.unassigned.length === 0 ? <p className="mt-1 text-[14px] text-ink/75">Every open ticket has an owner.</p> : (
          <ul className="mt-2 space-y-2">
            {w.unassigned.map((t) => (
              <li key={t.no} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14.5px]"><strong>#{t.no}</strong> {t.subject} <span className="text-ink/70">({t.client}, {ticketDueText(t, now)})</span></span>
                {isAgent ? <button type="button" className={btn} onClick={() => onAct(who, { t: 'assign', no: t.no, to: who })}>Take it</button> : <span className="text-[13px] text-ink/70">A manager assigns it, as in the journey above</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
