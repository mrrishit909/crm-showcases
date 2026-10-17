'use client';
import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TourLabel } from '@showcase/kit';
import StateGraph from './StateGraph';
import {
  PEOPLE,
  STATUS_LABEL,
  TICKET_EDGES,
  TOUR_NO,
  fmtClock,
  leakScan,
  requesterView,
  staffView,
  taskDueText,
  taskOverdue,
  ticketDueText,
  ticketOverdue,
  tourTicket,
  type Action,
  type Desk,
  type PersonId,
  type Status,
  type Ticket,
  type Visibility,
} from '../lib/desk';

const btn = 'inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-ink px-4 text-[15px] font-semibold leading-tight transition-colors';
const btnSolid = `${btn} bg-ink text-cream hover:bg-coral-ink hover:border-coral-ink`;
const btnLine = `${btn} bg-paper text-ink hover:bg-coral-tint`;
const field = 'min-h-[44px] w-full rounded-xl border-2 border-line bg-paper px-3 text-[15px] text-ink placeholder:text-ink/55 focus-visible:border-ink';

const STORY: { actor: PersonId; label: string; do: Action }[] = [
  { actor: 'rita', label: 'Rita files the request from the portal', do: { t: 'file' } },
  { actor: 'marta', label: 'Marta, the manager, assigns it to Eli', do: { t: 'assign', no: TOUR_NO, to: 'eli' } },
  { actor: 'eli', label: 'Eli starts work', do: { t: 'move', no: TOUR_NO, to: 'IN_PROGRESS' } },
  { actor: 'eli', label: 'Eli adds an internal note, staff only', do: { t: 'say', visibility: 'INTERNAL', body: 'Feed roller looks worn. There may be a spare in the van; if not, the supplier needs about 3 days.' } },
  { actor: 'eli', label: 'Eli creates a task linked to the ticket', do: { t: 'task' } },
  { actor: 'eli', label: 'Eli replies to the requester', do: { t: 'say', visibility: 'PUBLIC', body: 'Thanks Rita. The feed roller is worn. I will replace it tomorrow morning.' } },
  { actor: 'eli', label: 'Eli resolves it with a resolution note', do: { t: 'move', no: TOUR_NO, to: 'RESOLVED', note: 'Replaced the worn feed roller and printed a test batch without jams.' } },
  { actor: 'rita', label: 'Rita reopens it, with a reason', do: { t: 'move', no: TOUR_NO, to: 'REOPENED', note: 'It jammed again on the third sheet.' } },
];

// Attempts the app would refuse. The move target follows the ticket's current state so the refusal is about the actor, not the graph.
const TRIES: { label: string; actor: PersonId; need?: Status; do: (t: Ticket) => Action }[] = [
  { label: 'Ana moves Eli\u2019s ticket on', actor: 'ana', do: (t) => ({ t: 'move', no: TOUR_NO, to: TICKET_EDGES[t.status].at(-1) as Status, note: 'Done.' }) },
  { label: 'Ana replies to the requester', actor: 'ana', do: () => ({ t: 'say', visibility: 'PUBLIC', body: 'Hello, this is Ana.' }) },
  { label: 'Rita writes an internal note', actor: 'rita', do: () => ({ t: 'say', visibility: 'INTERNAL', body: 'Please ignore this.' }) },
  { label: 'Eli resolves without a note', actor: 'eli', do: () => ({ t: 'move', no: TOUR_NO, to: 'RESOLVED', note: '' }) },
  { label: 'Eli reopens a resolved ticket', actor: 'eli', need: 'RESOLVED', do: () => ({ t: 'move', no: TOUR_NO, to: 'REOPENED' }) },
];

function Chip({ tone, children }: { tone: 'coral' | 'sky' | 'ink' | 'red'; children: React.ReactNode }) {
  const c = { coral: 'bg-coral-tint text-coral-ink', sky: 'bg-sky-tint text-sky-ink', ink: 'bg-ink/10 text-ink', red: 'bg-[#fde3e3] text-[#9b1c1c]' }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${c}`}>{children}</span>;
}

export default function Journey({ d, now, onAct, onReset }: { d: Desk; now: number; onAct: (actor: PersonId, a: Action) => void; onReset: () => void }) {
  const uid = useId();
  const [actor, setActor] = useState<PersonId>('rita');
  const [step, setStep] = useState(0);
  const [vis, setVis] = useState<Visibility>('PUBLIC');
  const [body, setBody] = useState('');
  const [note, setNote] = useState('');
  const [assignTo, setAssignTo] = useState<PersonId>('eli');

  const t = tourTicket(d);
  const sv = staffView(d);
  const rv = requesterView(d);
  const scan = leakScan(d);
  const internal = d.thread.filter((m) => m.visibility === 'INTERNAL').length;
  const last = d.log.at(-1);
  const role = PEOPLE[actor].role;
  const story = STORY[step];

  const act = (a: Action) => onAct(actor, a);
  const move = (to: Status) => act({ t: 'move', no: TOUR_NO, to, note });
  const runStory = () => {
    if (!story) return;
    setActor(story.actor);
    onAct(story.actor, story.do);
    setStep(step + 1);
  };
  const reset = () => {
    onReset();
    setStep(0);
    setActor('rita');
    setBody('');
    setNote('');
    setVis('PUBLIC');
  };
  const dim = (to: Status) => (t && !TICKET_EDGES[t.status].includes(to) ? 'border-dashed' : '');

  return (
    <div>
      <TourLabel className="mb-6 inline-flex items-start gap-2 rounded-xl border-2 border-dashed border-coral-ink bg-paper px-3 py-2 text-[14px] font-medium text-coral-ink">
        Product tour: illustrative, uses synthetic data, and runs only in this page. The ticket edges, the actor rules and the refusal wording are the app&apos;s own; the people, ticket and texts are made up.
      </TourLabel>

      {/* who is acting + the story */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div role="group" aria-labelledby={`${uid}-act`}>
          <p id={`${uid}-act`} className="mb-2 font-display text-[15px] font-semibold uppercase tracking-[0.12em] text-ink/70">Acting as</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PEOPLE) as PersonId[]).map((p) => {
              const on = p === actor;
              return (
                <button key={p} type="button" aria-pressed={on} onClick={() => setActor(p)} className={`group relative inline-flex min-h-[52px] items-center gap-3 rounded-2xl border-2 px-3 py-1.5 text-left transition-colors ${on ? 'border-ink bg-ink text-cream' : 'border-line bg-paper text-ink hover:border-ink'}`}>
                  <span aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-full font-display text-[16px] font-bold ${PEOPLE[p].role === 'requester' ? 'bg-sky text-ink' : 'bg-coral text-ink'}`}>{PEOPLE[p].short[0]}</span>
                  <span className="leading-tight"><span className="block text-[15px] font-semibold">{PEOPLE[p].short}</span><span className={`block text-[12px] ${on ? 'text-cream/80' : 'text-ink/70'}`}>{PEOPLE[p].blurb}</span></span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-paper p-3 lg:w-[420px]">
          <p className="font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-ink/70">Guided journey, step {Math.min(step + 1, STORY.length)} of {STORY.length}</p>
          <p className="mt-1 min-h-[2.75rem] text-[15px] leading-snug">{story ? story.label : 'The story is complete. Switch actors above and try to break a rule, or reset.'}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={btnSolid} onClick={runStory} disabled={!story} aria-disabled={!story}>{story ? `Do it as ${PEOPLE[story.actor].short}` : 'Story complete'}</button>
            <button type="button" className={btnLine} onClick={reset}>Reset the tour</button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* actions */}
        <section aria-labelledby={`${uid}-ah`} className="rounded-3xl border-2 border-ink bg-paper p-4 shadow-[6px_6px_0_var(--accent)] sm:p-5">
          <h3 id={`${uid}-ah`} className="font-display text-[22px] font-bold">What {PEOPLE[actor].short} can try</h3>
          <p className="mt-1 text-[14px] text-ink/75">Every control is live. Controls the app would refuse are not hidden here; press them to see the refusal.</p>

          <AnimatePresence mode="wait" initial={false}>
            {last ? (
              <motion.p
                key={last.id}
                role="status"
                initial={{ opacity: 0, x: last.ok ? 0 : -8 }}
                animate={{ opacity: 1, x: last.ok ? 0 : [0, -7, 7, -4, 4, 0] }}
                transition={{ duration: 0.4 }}
                className={`mt-3 rounded-xl border-2 px-3 py-2 text-[14px] font-medium ${last.ok ? 'border-sky-ink bg-sky-tint text-ink' : 'border-[#9b1c1c] bg-[#fde3e3] text-[#7a1212]'}`}
              >
                <span className="mr-1 font-display font-bold">{last.ok ? 'Done.' : 'Refused.'}</span>{last.text}
              </motion.p>
            ) : (
              <p role="status" className="mt-3 rounded-xl border-2 border-dashed border-line px-3 py-2 text-[14px] text-ink/75">Nothing has happened yet. File the request as Rita, or press &ldquo;Do it as Rita&rdquo;.</p>
            )}
          </AnimatePresence>

          <div className="mt-4 space-y-5">
            <div>
              <button type="button" className={btnSolid} disabled={role !== 'requester' || !!t} onClick={() => act({ t: 'file' })}>File the request</button>
              <span className="ml-2 text-[13px] text-ink/70">{t ? `Filed as #${t.no}` : role === 'requester' ? 'Rita files from the portal' : 'Switch to Rita to file'}</span>
            </div>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-1 font-display text-[14px] font-semibold uppercase tracking-[0.1em] text-ink/70">Assign</legend>
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-[10rem] flex-1">
                  <label htmlFor={`${uid}-to`} className="sr-only">Assign to</label>
                  <select id={`${uid}-to`} className={field} value={assignTo} onChange={(e) => setAssignTo(e.target.value as PersonId)}>
                    <option value="eli">Eli Agent</option>
                    <option value="ana">Ana Agent</option>
                  </select>
                </div>
                <button type="button" className={btnLine} disabled={!t} onClick={() => act({ t: 'assign', no: TOUR_NO, to: assignTo })}>Assign</button>
              </div>
            </fieldset>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-1 font-display text-[14px] font-semibold uppercase tracking-[0.1em] text-ink/70">Move the ticket</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`${btnLine} ${dim('IN_PROGRESS')}`} disabled={!t} onClick={() => move('IN_PROGRESS')}>Start work</button>
                <button type="button" className={`${btnLine} ${dim('WAITING')}`} disabled={!t} onClick={() => move('WAITING')}>Wait for requester</button>
                <button type="button" className={`${btnLine} ${dim('RESOLVED')}`} disabled={!t} onClick={() => move('RESOLVED')}>Resolve</button>
                <button type="button" className={`${btnLine} ${dim('REOPENED')}`} disabled={!t} onClick={() => move('REOPENED')}>Reopen</button>
              </div>
              <label htmlFor={`${uid}-note`} className="mt-2 block text-[13px] text-ink/75">Resolution note (needed to resolve) or reason (needed when a requester reopens)</label>
              <input id={`${uid}-note`} className={`${field} mt-1`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was done, or what is still wrong" />
            </fieldset>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-1 font-display text-[14px] font-semibold uppercase tracking-[0.1em] text-ink/70">Write in the thread</legend>
              <div className="inline-flex rounded-full border-2 border-ink p-0.5" role="group" aria-label="Who will see this message">
                {(['PUBLIC', 'INTERNAL'] as Visibility[]).map((v) => (
                  <button key={v} type="button" aria-pressed={vis === v} onClick={() => setVis(v)} className={`min-h-[40px] rounded-full px-3 text-[14px] font-semibold ${vis === v ? (v === 'INTERNAL' ? 'bg-coral-ink text-white' : 'bg-ink text-cream') : 'text-ink hover:bg-coral-tint'}`}>
                    {v === 'PUBLIC' ? (role === 'requester' ? 'Reply to the team' : 'Reply to requester') : 'Internal note'}
                  </button>
                ))}
              </div>
              <label htmlFor={`${uid}-body`} className="sr-only">Message</label>
              <textarea id={`${uid}-body`} rows={3} className={`${field} mt-2 py-2`} value={body} onChange={(e) => setBody(e.target.value)} placeholder={vis === 'INTERNAL' ? 'Staff only. The requester never receives this.' : 'The requester will see this.'} />
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={btnSolid} disabled={!t} onClick={() => { act({ t: 'say', visibility: vis, body }); if (PEOPLE[actor].role !== 'requester' || vis === 'PUBLIC') setBody(''); }}>Send</button>
                <button type="button" className={btnLine} disabled={!t} onClick={() => act({ t: 'task' })}>New linked task</button>
              </div>
            </fieldset>

          </div>
        </section>

        {/* graph + log */}
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby={`${uid}-gh`} className="rounded-3xl border-2 border-ink bg-paper p-4 sm:p-5">
            <h3 id={`${uid}-gh`} className="font-display text-[22px] font-bold">The ticket&apos;s state graph</h3>
            <p className="mb-2 text-[14px] text-ink/75">Same five states and seven edges as the app. Lit edges are the ones {PEOPLE[actor].short} may take right now.</p>
            <StateGraph ticket={t} actor={actor} />
          </section>
          <section aria-labelledby={`${uid}-th`} className="rounded-3xl border-2 border-dashed border-ink bg-paper p-4">
            <h3 id={`${uid}-th`} className="font-display text-[18px] font-bold">Try to break a rule</h3>
            <p className="mb-2 text-[14px] text-ink/75">Each button acts as the named person and asks for something the app refuses.</p>
            <div className="flex flex-wrap gap-2">
              {TRIES.map((x) => (
                <button key={x.label} type="button" disabled={!t || (!!x.need && t.status !== x.need)} className={`${btnLine} text-[14px]`} onClick={() => { if (!t) return; setActor(x.actor); onAct(x.actor, x.do(t)); }}>{x.label}</button>
              ))}
            </div>
            <p className="mt-2 text-[12.5px] text-ink/70">{t ? 'The last one unlocks once the ticket is resolved.' : 'File the request first.'}</p>
          </section>
          <section aria-labelledby={`${uid}-lh`} className="rounded-3xl border-2 border-line bg-paper p-4">
            <h3 id={`${uid}-lh`} className="font-display text-[16px] font-bold">Desk log</h3>
            <ol className="mt-2 space-y-1 text-[13.5px]" aria-label="Most recent first, last six">
              {d.log.length === 0 ? <li className="text-ink/70">Empty. Actions and refusals appear here.</li> : d.log.slice(-6).reverse().map((l) => (
                <li key={l.id} className="flex gap-2"><span aria-hidden="true" className={l.ok ? 'text-sky-ink' : 'text-[#9b1c1c]'}>{l.ok ? '●' : '■'}</span><span><span className="sr-only">{l.ok ? 'Done: ' : 'Refused: '}</span>{l.text}</span></li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {/* the wall */}
      <div className="mt-8 rounded-3xl border-2 border-ink bg-ink p-4 text-cream sm:p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <p className="text-[15px]"><span className="font-display text-[28px] font-bold leading-none text-coral-light">{d.thread.length}</span> <span className="text-cream/85">entries in the one thread, {internal} of them internal</span></p>
          <code className="rounded-xl bg-cream/10 px-3 py-2 text-center font-mono text-[13px] leading-snug text-cream">thread.filter((m) =&gt; m.visibility === &apos;PUBLIC&apos;)</code>
          <p className="text-[15px] md:text-right">
            <motion.span key={internal} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-[28px] font-bold leading-none text-[#8fd0ee]">{rv ? rv.messages.length : 0}</motion.span> <span className="text-cream/85">reach the requester, and {internal} held back</span>
          </p>
        </div>
        <p className="mt-3 border-t border-cream/20 pt-3 text-[13.5px] text-cream/85" role="status">
          Live scan of the requester&apos;s payload ({scan.bytes} characters) for {scan.checked} internal {scan.checked === 1 ? 'string' : 'strings'}: <strong className="text-cream">{scan.found} found</strong>. The scan runs after every action, in the page. The app&apos;s own tests do the same against every requester-reachable response.
        </p>
      </div>

      {/* the two views, side by side, from one model */}
      <div className="mt-6 grid gap-5 md:grid-cols-[minmax(0,1fr)_18px_minmax(0,1fr)] md:gap-0">
        <section aria-labelledby={`${uid}-sv`} className="rounded-3xl border-2 border-coral-ink bg-paper md:rounded-r-none md:border-r-0">
          <header className="rounded-t-[22px] bg-coral-tint px-4 py-3 md:rounded-tr-none">
            <h3 id={`${uid}-sv`} className="font-display text-[20px] font-bold text-coral-ink">Staff view</h3>
            <p className="text-[13px] text-ink/80">Manager and agents: everything</p>
          </header>
          <div className="min-h-[360px] p-4">
            {sv ? (
              <>
                <p className="font-display text-[19px] font-bold leading-tight">#{sv.ticket.no} {sv.ticket.subject}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[14px]">
                  <dt className="text-ink/70">Status</dt><dd><Chip tone={sv.ticket.status === 'RESOLVED' ? 'sky' : 'coral'}>{STATUS_LABEL[sv.ticket.status]}</Chip></dd>
                  <dt className="text-ink/70">Assigned to</dt><dd>{sv.ticket.assignee ? PEOPLE[sv.ticket.assignee].name : 'Unassigned'}</dd>
                  <dt className="text-ink/70">Due</dt><dd className={ticketOverdue(sv.ticket, now) ? 'font-semibold text-[#9b1c1c]' : ''}>{ticketDueText(sv.ticket, now)}</dd>
                  <dt className="text-ink/70">Client</dt><dd>{sv.ticket.client}, High priority</dd>
                </dl>
                <h4 className="mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">Conversation</h4>
                <ul className="mt-1 space-y-2">
                  <AnimatePresence initial={false}>
                    {sv.thread.map((m) => (
                      <motion.li key={m.id} layout initial={{ opacity: 0, y: 10, scale: m.visibility === 'INTERNAL' ? 1.04 : 1 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className={m.visibility === 'INTERNAL' ? 'rounded-xl border-2 border-[#d9a400] bg-[#fff6cc] p-2.5' : PEOPLE[m.by].role === 'requester' ? 'rounded-xl border border-line bg-paper p-2.5' : 'rounded-xl border border-sky/50 bg-sky-tint p-2.5'}>
                        <p className="flex flex-wrap items-center gap-2 text-[13px]"><strong>{PEOPLE[m.by].name}</strong>{m.visibility === 'INTERNAL' ? <Chip tone="coral">Internal note: staff only</Chip> : PEOPLE[m.by].role === 'requester' ? <Chip tone="ink">From the requester</Chip> : <Chip tone="sky">Sent to the requester</Chip>}</p>
                        <p className="mt-1 text-[14.5px] leading-snug">{m.body}</p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                {sv.ticket.resolutionNote ? <p className="mt-2 rounded-xl border border-line p-2.5 text-[14px]"><strong>Resolution note:</strong> {sv.ticket.resolutionNote}</p> : null}
                <h4 className="mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">Tasks linked to this ticket</h4>
                {sv.tasks.length ? (
                  <ul className="mt-1 space-y-1 text-[14px]">{sv.tasks.map((k) => <li key={k.id}>{k.title} <span className="text-ink/70">({k.assignee ? PEOPLE[k.assignee].short : 'unassigned'}, {k.status === 'TODO' ? 'to do' : k.status.toLowerCase()}, <span className={taskOverdue(k, now) ? 'font-semibold text-[#9b1c1c]' : ''}>{taskDueText(k, now)}</span>)</span></li>)}</ul>
                ) : <p className="mt-1 text-[14px] text-ink/70">None yet.</p>}
                <h4 className="mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">History (append-only)</h4>
                <ul className="mt-1 space-y-0.5 text-[13.5px]">
                  {sv.trans.map((x) => <li key={`t${x.id}`}>{x.from ? `${STATUS_LABEL[x.from]} to ${STATUS_LABEL[x.to]}` : `Filed as ${STATUS_LABEL[x.to]}`} by {PEOPLE[x.by].short}</li>)}
                  {sv.asg.map((x) => <li key={`a${x.id}`}>{x.from ? PEOPLE[x.from].short : 'Nobody'} to {x.to ? PEOPLE[x.to].short : 'nobody'} by {PEOPLE[x.by].short}</li>)}
                </ul>
              </>
            ) : <p className="py-10 text-center text-[15px] text-ink/70">No ticket yet.</p>}
          </div>
        </section>

        <div aria-hidden="true" className="roost-wall hidden md:block" />

        <section aria-labelledby={`${uid}-rv`} className="rounded-3xl border-2 border-sky-ink bg-paper md:rounded-l-none md:border-l-0">
          <header className="rounded-t-[22px] bg-sky-tint px-4 py-3 md:rounded-tl-none">
            <h3 id={`${uid}-rv`} className="font-display text-[20px] font-bold text-sky-ink">Requester view</h3>
            <p className="text-[13px] text-ink/80">Rita, signed in to the portal: public columns only</p>
          </header>
          <div className="min-h-[360px] p-4">
            {rv ? (
              <>
                <p className="font-display text-[19px] font-bold leading-tight">#{rv.no} {rv.subject}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[14px]">
                  <dt className="text-ink/70">Status</dt><dd><Chip tone={rv.status === 'RESOLVED' ? 'sky' : 'ink'}>{STATUS_LABEL[rv.status]}</Chip></dd>
                  <dt className="text-ink/70">Team</dt><dd>{rv.assigned ? 'Someone is on it' : 'Not picked up yet'}</dd>
                </dl>
                {rv.resolution ? (
                  <div className="mt-3 rounded-xl border-2 border-line p-2.5">
                    <p className="font-display text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/70">How it was resolved</p>
                    <p className="text-[14.5px]">{rv.resolution}</p>
                  </div>
                ) : null}
                <h4 className="mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">Conversation</h4>
                <ul className="mt-1 space-y-2">
                  <AnimatePresence initial={false}>
                    {rv.messages.map((m) => (
                      <motion.li key={m.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} className="rounded-xl border border-line p-2.5">
                        <p className="text-[13px]"><strong>{m.from}</strong></p>
                        <p className="mt-1 text-[14.5px] leading-snug">{m.body}</p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <h4 className="mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">Progress</h4>
                <ul className="mt-1 space-y-0.5 text-[13.5px]">{rv.progress.map((p, i) => <li key={i}>{p}</li>)}</ul>
                <p className="mt-4 text-[13px] text-ink/70">No tasks, no assignee name, no internal notes: none of them is a field of this view.</p>
              </>
            ) : <p className="py-10 text-center text-[15px] text-ink/70">Rita has not filed anything yet.</p>}
          </div>
        </section>
      </div>
      <p className="mt-3 text-[13px] text-ink/70">Tour clock: {fmtClock(now)}. It moves in the My work section below.</p>
    </div>
  );
}
