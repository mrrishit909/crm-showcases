'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ChevronRight, EyeOff, Eye } from 'lucide-react';
import { TourLabel } from '@showcase/kit';
import { DEPTS, LEADS, VIEWERS, explain, leadsSeen, visibleDepts, type Dept } from '../lib/org-model';

const kids = (depts: Dept[], id: string | null) => depts.filter((d) => d.parent === id);

export function OrgExplorer() {
  const [restricted, setRestricted] = useState<Record<string, boolean>>(() => Object.fromEntries(DEPTS.map((d) => [d.id, d.restricted])));
  const [viewerId, setViewerId] = useState('ceo');
  const [sel, setSel] = useState('emea');
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(DEPTS.map((d) => [d.id, true])));

  const depts = useMemo(() => DEPTS.map((d) => ({ ...d, restricted: restricted[d.id] })), [restricted]);
  const viewer = VIEWERS.find((v) => v.id === viewerId)!;
  const vis = useMemo(() => visibleDepts(depts, viewer), [depts, viewer]);
  const seen = leadsSeen(depts, viewer);
  const hiddenDepts = depts.length - vis.size;
  const hiddenLeads = LEADS.length - seen.length;
  const selDept = depts.find((d) => d.id === sel)!;
  const selLeads = LEADS.filter((l) => l.dept === sel);
  const changed = depts.some((d) => d.restricted !== DEPTS.find((o) => o.id === d.id)!.restricted);

  const node = (d: Dept): ReactNode => {
    const ch = kids(depts, d.id);
    const isOpen = open[d.id];
    const visible = vis.has(d.id);
    const active = sel === d.id;
    const own = LEADS.filter((l) => l.dept === d.id).length;
    return (
      <li key={d.id}>
        <div className="flex items-center gap-1">
          {ch.length ? (
            <button type="button" aria-expanded={isOpen} aria-controls={`kids-${d.id}`} aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${d.name}`} onClick={() => setOpen((o) => ({ ...o, [d.id]: !o[d.id] }))} className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-raise hover:text-ink">
              <ChevronRight aria-hidden className={`size-5 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
            </button>
          ) : (
            <span aria-hidden className="grid size-11 shrink-0 place-items-center"><span className={`size-2 rounded-full ${visible ? 'bg-mint' : 'border border-dashed border-muted'}`} /></span>
          )}
          <button
            type="button"
            aria-pressed={active}
            onClick={() => setSel(d.id)}
            className={`flex min-h-11 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-1.5 text-left transition-colors ${active ? 'border-amber bg-raise' : 'border-transparent hover:bg-raise/60'} ${visible ? '' : 'text-muted'}`}
          >
            <span className={`display text-lg font-semibold ${visible ? '' : 'line-through decoration-muted/60'}`}>{d.name}</span>
            <span className="text-sm text-muted">{own} {own === 1 ? 'lead' : 'leads'}</span>
            {d.restricted ? <span className="rounded-full border border-amber/60 px-2 text-xs font-semibold text-amber">restricted</span> : null}
            <span className={`ml-auto inline-flex items-center gap-1 text-xs font-semibold ${visible ? 'text-mint' : 'text-coral'}`}>
              {visible ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
              {visible ? 'you see it' : 'hidden from you'}
            </span>
          </button>
        </div>
        <AnimatePresence initial={false}>
          {ch.length && isOpen ? (
            <motion.ul id={`kids-${d.id}`} key="k" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} className="overflow-hidden">
              {ch.map(node)}
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </li>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-3xl border border-line bg-surface p-4 sm:p-6 lg:p-8">
        <TourLabel className="mb-5 text-sm text-muted" />
        <fieldset>
          <legend className="mb-2 text-sm font-semibold uppercase tracking-widest text-amber">View the chart as</legend>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {VIEWERS.map((v) => (
              <button key={v.id} type="button" aria-pressed={v.id === viewerId} onClick={() => setViewerId(v.id)} className={`min-h-11 rounded-2xl border px-3 py-1.5 text-left text-sm leading-tight transition-colors sm:rounded-full sm:px-4 ${v.id === viewerId ? 'border-mint bg-mint text-bg' : 'border-line bg-bg hover:border-muted'}`}>
                <span className="block font-semibold sm:inline">{v.person}</span> <span className={`block text-xs sm:inline sm:text-sm ${v.id === viewerId ? 'text-bg/80' : 'text-muted'}`}>{v.title}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 rounded-2xl bg-bg p-4 sm:p-5" aria-live="polite">
          <p className="display text-2xl font-semibold sm:text-3xl">
            {viewer.person} sees <span className="text-mint">{seen.length}</span> of {LEADS.length} leads.
          </p>
          <p className="mt-1 text-muted">
            {hiddenLeads === 0 ? 'Nothing is hidden from this role.' : `Hidden from them: ${hiddenLeads} ${hiddenLeads === 1 ? 'lead' : 'leads'} in ${hiddenDepts} ${hiddenDepts === 1 ? 'department' : 'departments'}.`}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
            {LEADS.map((l) => (
              <span key={l.id} className={`size-3.5 rounded-full border transition-colors duration-300 ${vis.has(l.dept) ? 'border-mint bg-mint' : 'border-muted bg-transparent'}`} />
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="display text-xl font-semibold">The chart</h4>
              <div className="flex gap-2 text-sm">
                <button type="button" onClick={() => setOpen(Object.fromEntries(DEPTS.map((d) => [d.id, true])))} className="min-h-11 rounded-full border border-line px-3 hover:border-muted">Expand all</button>
                <button type="button" onClick={() => setOpen(Object.fromEntries(DEPTS.map((d) => [d.id, false])))} className="min-h-11 rounded-full border border-line px-3 hover:border-muted">Collapse all</button>
              </div>
            </div>
            <nav aria-label="Departments" className="tree"><ul>{node(depts[0])}</ul></nav>
            <p className="mt-3 text-sm text-muted">This page draws the whole chart so you can see what is hidden. The app itself would show this person only the departments they may see, plus a count such as &ldquo;1 other department(s) exist that you cannot see&rdquo;.</p>
          </div>

          <div className="rounded-2xl border border-line p-4 sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                <p className="text-sm font-semibold uppercase tracking-widest text-amber">Selected department</p>
                <h4 className="display mt-1 text-2xl font-semibold">{selDept.name}</h4>
                <p className="text-muted">{selLeads.length} {selLeads.length === 1 ? 'lead belongs' : 'leads belong'} to it{selDept.parent ? `, under ${depts.find((d) => d.id === selDept.parent)!.name}` : ', at the top of the chart'}.</p>
                <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-bg p-3 text-sm">
                  <input type="checkbox" checked={restricted[sel]} onChange={(e) => setRestricted((r) => ({ ...r, [sel]: e.target.checked }))} className="mt-0.5 size-5 accent-amber" />
                  <span><b>Restricted.</b> Hides this department and everything below it from the departments above; its own members still see it.</span>
                </label>

                <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-muted">Who may see these leads</p>
                <ul className="mt-2 divide-y divide-line">
                  {VIEWERS.map((v) => {
                    const e = explain(depts, v, sel);
                    return (
                      <li key={v.id} className={`grid grid-cols-[auto_1fr] gap-x-3 py-2.5 ${v.id === viewerId ? 'rounded-lg bg-bg px-3' : ''}`}>
                        <span aria-hidden className={`mt-1.5 size-3 rounded-full border ${e.visible ? 'border-mint bg-mint' : 'border-coral'}`} />
                        <div>
                          <p className="font-semibold">{v.person} <span className="font-normal text-muted">{v.title}</span>: <span className={e.visible ? 'text-mint' : 'text-coral'}>{e.visible ? 'can see them' : 'cannot see them'}</span></p>
                          <p className="text-sm text-muted">{e.why}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-muted">For {viewer.person}</p>
                {vis.has(sel) ? (
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {selLeads.length ? selLeads.map((l) => <li key={l.id} className="rounded-lg bg-bg px-3 py-1.5">{l.name}</li>) : <li className="text-muted">No leads in this department.</li>}
                  </ul>
                ) : (
                  <p className="mt-2 rounded-lg border border-dashed border-coral/60 p-3 text-coral">
                    {selLeads.length} {selLeads.length === 1 ? 'lead is' : 'leads are'} hidden from {viewer.person}. For them a hidden lead does not exist: no list row, no detail page, no segment or rollup count.
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
            {changed ? (
              <button type="button" onClick={() => setRestricted(Object.fromEntries(DEPTS.map((d) => [d.id, d.restricted])))} className="mt-4 min-h-11 rounded-full border border-amber px-4 text-sm font-semibold text-amber hover:bg-amber hover:text-bg">Reset restrictions to the demo chart</button>
            ) : null}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
