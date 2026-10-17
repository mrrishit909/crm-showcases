'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { TourLabel, usePrefersReducedMotion } from '@showcase/kit';
import { Api } from './Api';
import { Cables, type Geo } from './Cables';
import { Shell, type PageId } from './Shell';
import {
  MODULES, MODULE_IDS, NEW_INVOICES, SEED_ON, SEED_RECORDS, apply, countLabel, decide, fingerprint, nameOf,
  type Decision, type ModuleId, type Records,
} from '../rack/model';

const STEPS = [
  { k: 'try', t: 'Try to switch on Invoicing and read why it cannot start yet' },
  { k: 'inv', t: 'Switch on Inventory, the missing prerequisite' },
  { k: 'on', t: 'Switch on Invoicing' },
  { k: 'new', t: 'Open Invoices in the mock app and create an invoice' },
  { k: 'off', t: 'Switch Invoicing off: read the review, confirm, then see the page and the API denied' },
  { k: 'again', t: 'Switch Invoicing on again and compare the invoices' },
] as const;
type StepKey = (typeof STEPS)[number]['k'];

type Notice = { kind: 'idle' } | { kind: 'info'; title: string; text: string } | { kind: 'refuse' | 'review'; d: Decision };

const keptSentence = (off: ModuleId[], r: Records) => off.map((m) => countLabel(m, r)).join(', ');

export function Tour() {
  const reduced = usePrefersReducedMotion();
  const [on, setOn] = useState<ModuleId[]>(SEED_ON);
  const [records, setRecords] = useState<Records>(SEED_RECORDS);
  const [notice, setNotice] = useState<Notice>({ kind: 'idle' });
  const [done, setDone] = useState<Partial<Record<StepKey, boolean>>>({});
  const [snap, setSnap] = useState<Partial<Record<ModuleId, string>>>({});
  const [ep, setEp] = useState('/contacts');
  const [page, setPage] = useState<PageId>('dashboard');
  const [hot, setHot] = useState<ModuleId | null>(null);
  const onSet = useMemo(() => new Set(on), [on]);

  const units = useRef<Partial<Record<ModuleId, HTMLElement | null>>>({});
  const switches = useRef<Partial<Record<ModuleId, HTMLButtonElement | null>>>({});
  const body = useRef<HTMLDivElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const review = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  // cables need to know where each unit sits; measured, so they follow any layout at any width
  useLayoutEffect(() => {
    const measure = () => {
      if (!body.current || !gutter.current) return;
      const u: Geo['units'] = {};
      for (const m of MODULE_IDS) {
        const el = units.current[m];
        if (el) u[m] = { top: el.offsetTop, h: el.offsetHeight };
      }
      const next = { w: gutter.current.offsetWidth, h: body.current.offsetHeight, units: u };
      setGeo((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(body.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (notice.kind !== 'review' || notice.d.kind !== 'review') return;
    const id = notice.d.id;
    review.current?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setNotice({ kind: 'idle' });
      switches.current[id]?.focus();
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [notice]);

  const mark = useCallback((k: StepKey) => setDone((s) => (s[k] ? s : { ...s, [k]: true })), []);
  const shake = (id: ModuleId) => {
    if (reduced) return;
    units.current[id]?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }],
      { duration: 380, easing: 'ease-out' },
    );
  };

  function flip(id: ModuleId) {
    const d = decide(onSet, id);
    if (d.kind === 'refuse') {
      setNotice({ kind: 'refuse', d });
      shake(id);
      if (id === 'invoicing') mark('try');
    } else if (d.kind === 'review') {
      setNotice({ kind: 'review', d });
    } else {
      setOn([...apply(onSet, d)]);
      const back = snap[id] !== undefined;
      const same = back && snap[id] === fingerprint(id, records);
      setNotice({
        kind: 'info',
        title: `${nameOf(id)} is on`,
        text: back
          ? `Its ${countLabel(id, records)} are back${same ? ', identical to what was there when it was switched off' : ''}.`
          : `Its prerequisites were on, so it started. ${MODULES[id].nav[0].label} is back in the menu.`,
      });
      if (id === 'inventory') mark('inv');
      if (id === 'invoicing') mark(done.off ? 'again' : 'on');
    }
  }
  const confirm = (d: Extract<Decision, { kind: 'review' }>) => {
    setSnap((s) => ({ ...s, ...Object.fromEntries(d.off.map((m) => [m, fingerprint(m, records)])) }));
    setOn([...apply(onSet, d)]);
    setPage(d.id);
    setEp(MODULES[d.id].apiPrefixes[0]);
    setNotice({ kind: 'info', title: `${d.off.map(nameOf).join(', ')} switched off`, text: `Kept: ${keptSentence(d.off, records)}. The menu lost the item${d.off.length > 1 ? 's' : ''} and the API now answers 403 module_disabled.` });
    if (d.off.includes('invoicing')) mark('off');
    switches.current[d.id]?.focus();
  };
  const cancel = (id: ModuleId) => {
    setNotice({ kind: 'idle' });
    switches.current[id]?.focus();
  };
  const newInvoice = () => {
    const made = records.invoices.length - 2;
    const next = NEW_INVOICES[made];
    if (!next) return;
    setRecords({ ...records, invoices: [{ ...next, no: records.invoices.length + 1 }, ...records.invoices] });
    mark('new');
  };
  const reset = () => {
    setOn(SEED_ON); setRecords(SEED_RECORDS); setNotice({ kind: 'idle' }); setDone({}); setSnap({}); setEp('/contacts'); setPage('dashboard');
  };
  const pristine = on.length === SEED_ON.length && on.every((m) => SEED_ON.includes(m)) && records === SEED_RECORDS && Object.keys(done).length === 0;

  const decision = notice.kind === 'refuse' || notice.kind === 'review' ? notice.d : null;
  const current = STEPS.findIndex((s) => !done[s.k]);
  const missingNow = decision?.kind === 'refuse' ? decision.missing : [];

  return (
    <MotionConfig reducedMotion="user">
      <div className="tour">
        <TourLabel className="tour__label" />

        <div className="steps-wrap">
        <ol className="steps" aria-label="The defining workflow, step by step">
          {STEPS.map((s, i) => (
            <li key={s.k} data-state={done[s.k] ? 'done' : i === current ? 'now' : 'todo'}>
              <span className="steps__n" aria-hidden="true">{done[s.k] ? '✓' : i + 1}</span>
              <span className="steps__t">{s.t}{done[s.k] ? ' (done)' : i === current ? ' (next)' : ''}</span>
            </li>
          ))}
        </ol>
        <p className="steps__now" aria-hidden="true">{current === -1 ? 'All six steps done.' : `Step ${current + 1} of 6: ${STEPS[current].t}.`}</p>
        </div>

        <section className="rack" aria-labelledby="rack-h" data-area="rack">
          <header className="rack__head">
            <h3 id="rack-h" className="mono">Rack RK-4 · Brightside Trading</h3>
            <button type="button" className="btn btn--ghost" onClick={reset} disabled={pristine}>Reset tour</button>
          </header>
          <div className="rack__body" ref={body}>
            <div className="rack__units" onPointerLeave={() => setHot(null)}>
              {MODULE_IDS.map((id, i) => {
                const m = MODULES[id];
                const isOn = onSet.has(id);
                const flag = decision?.kind === 'refuse' && decision.id === id ? 'blocked' : decision?.kind === 'review' && decision.off.includes(id) ? 'going' : missingNow.includes(id) ? 'needed' : 'none';
                const dependents = MODULE_IDS.filter((x) => MODULES[x].dependsOn.includes(id));
                return (
                  <div key={id} className="unit" data-on={isOn} data-flag={flag} ref={(el) => { units.current[id] = el; }} onPointerEnter={() => setHot(id)} onFocus={() => setHot(id)} onBlur={() => setHot(null)}>
                    <div className="unit__id" aria-hidden="true">
                      <span className="mono">U{i + 1}</span>
                      <span className="led" />
                    </div>
                    <div className="unit__main">
                      <h4 id={`u-${id}`} className="unit__name">{m.name}<span className="mono unit__ver">v{m.version}</span></h4>
                      <p className="unit__desc">{m.description}</p>
                      <p className="unit__deps">
                        {m.dependsOn.length ? (
                          <>
                            <span className="mono">needs</span>
                            {m.dependsOn.map((d) => <span key={d} className="chip" data-met={onSet.has(d)}>{nameOf(d)}</span>)}
                          </>
                        ) : <span className="mono">needs nothing</span>}
                        {dependents.length ? <span className="mono unit__by">needed by {dependents.map(nameOf).join(', ')}</span> : null}
                      </p>
                    </div>
                    <div className="unit__ctl">
                      <button
                        type="button" role="switch" aria-checked={isOn} aria-labelledby={`u-${id}`} className="switch"
                        ref={(el) => { switches.current[id] = el; }} onClick={() => flip(id)}
                      >
                        <span className="switch__track" data-on={isOn}>
                          <motion.span className="switch__knob" layout transition={{ type: 'spring', stiffness: 520, damping: 34 }} />
                        </span>
                        <span className="switch__text mono" aria-hidden="true">{isOn ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>
                    <p className="unit__data mono">{isOn ? `${countLabel(id, records)} in use` : `off, keeping ${countLabel(id, records)}`}</p>
                  </div>
                );
              })}
            </div>
            <div className="rack__gutter" ref={gutter}>
              {geo && Object.keys(geo.units).length === MODULE_IDS.length ? <Cables geo={geo} on={onSet} decision={decision} hot={hot} reduced={reduced} /> : null}
            </div>
          </div>
          <p className="rack__foot mono">{on.length} of 4 modules on · cables: a unit plugs into what it needs</p>
        </section>

        <div className="tour__side">
        <section className="console" aria-labelledby="console-h" data-area="console">
          <h3 id="console-h" className="mono console__tag">Console: what the app would say</h3>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={notice.kind === 'idle' ? 'idle' : notice.kind + ('d' in notice ? notice.d.id : notice.kind === 'info' ? notice.title : '')} className="console__body" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {notice.kind === 'idle' && (
                <div aria-live="polite">
                  <p className="console__lead">Flip a switch on the rack.</p>
                  <p>{current === -1 ? 'You have been through the whole workflow. Reset the tour to run it again.' : `Next: ${STEPS[current].t}.`}</p>
                </div>
              )}
              {notice.kind === 'info' && (
                <div role="status">
                  <p className="console__lead">{notice.title}</p>
                  <p>{notice.text}</p>
                </div>
              )}
              {notice.kind === 'refuse' && notice.d.kind === 'refuse' && (
                <div role="alert">
                  <p className="console__lead">{nameOf(notice.d.id)} did not switch on</p>
                  <p className="console__quote">{notice.d.message}</p>
                  <p>Nothing changed. {notice.d.missing.map((m) => nameOf(m)).join(' and ')} {notice.d.missing.length > 1 ? 'are' : 'is'} off; the cable{notice.d.missing.length > 1 ? 's' : ''} to {notice.d.missing.length > 1 ? 'them' : 'it'} lit up on the rack.</p>
                </div>
              )}
              {notice.kind === 'review' && notice.d.kind === 'review' && (() => {
                const d = notice.d;
                return (
                  <div ref={review} tabIndex={-1} role="group" aria-labelledby="rev-h" className="review">
                    <p id="rev-h" className="console__lead">Switch off {nameOf(d.id)}?</p>
                    <p>{d.description}</p>
                    <ul className="review__list">
                      <li><strong>Kept:</strong> {keptSentence(d.off, records)} stay in the database and come back when switched on again.</li>
                      {d.cascade.length ? <li><strong>Also switched off, in this order:</strong> {d.off.map(nameOf).join(', ')}.</li> : null}
                      <li><strong>Stops:</strong> {d.off.length > 1 ? 'their navigation, their pages, their API' : 'its navigation, its pages, its API'} (403 module_disabled){d.handlers.length ? `, and the scheduled handler: ${d.handlers.join('; ')}` : ''}.</li>
                    </ul>
                    <div className="review__act">
                      <button type="button" className="btn btn--danger" onClick={() => confirm(d)}>{d.cascade.length ? 'Switch all of them off' : 'Switch off'}</button>
                      <button type="button" className="btn btn--ghost" onClick={() => cancel(d.id)}>Cancel</button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </AnimatePresence>
        </section>

        <section className="panel" aria-labelledby="shell-h" data-area="shell">
          <h3 id="shell-h" className="mono panel__tag">The menu and pages follow the switches</h3>
          <LayoutGroup>
            <Shell on={onSet} records={records} page={page} setPage={setPage} onNewInvoice={newInvoice} />
          </LayoutGroup>
        </section>
        </div>

        <section className="panel" aria-labelledby="api-h" data-area="api">
          <h3 id="api-h" className="mono panel__tag">The API, as the route guard answers it</h3>
          <Api on={onSet} records={records} selected={ep} onSelect={setEp} />
        </section>
      </div>
    </MotionConfig>
  );
}
