'use client';
import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Archive, CalendarDays, Check, Hash, Link2, ListChecks, Pencil, Plus, RotateCcw, ToggleLeft, Type, X } from 'lucide-react';
import { TourLabel } from '@showcase/kit';
import {
  MAX_FILTERS, OPS, TARGETS, TYPES, TYPE_LABEL, active, addField, checkRequired, initialFields, initialRecs, isEmpty, matches, parse, raw, recLabel, rename, retype, show, slug, stored,
  type Field, type FType, type Filter, type Op, type Rec, type Refusal, type Target, type Val,
} from '../lib/schema';

const ICON: Record<FType, typeof Type> = { text: Type, number: Hash, date: CalendarDays, boolean: ToggleLeft, select: ListChecks, relation: Link2 };
type Outcome = { ok: boolean; text: string; refusal?: Refusal };
const STEPS = [
  { name: 'Build', hint: 'Add a field. The form below is prefilled with Purchase date, type Date: press Add field.' },
  { name: 'Create', hint: 'The generated form already has the new field. Fill it in and save a record: it appears at once, with no build and no restart.' },
  { name: 'Require', hint: 'Open Edit on Purchase date and choose Make required. The five older records have no date.' },
  { name: 'Backfill', hint: 'The change was refused with the offending records. Pick a backfill date and apply it.' },
  { name: 'Isolate', hint: 'Switch to the other workspace and try to open the assets collection.' },
];

function ValueInput({ f, value, onChange, id, label, invalid, describedBy }: { f: Field; value: string; onChange: (v: string) => void; id: string; label?: string; invalid?: boolean; describedBy?: string }) {
  const p = { id, value, className: 'inp', 'aria-label': label, 'aria-invalid': invalid || undefined, 'aria-describedby': describedBy };
  const set = (e: { target: { value: string } }) => onChange(e.target.value);
  if (f.type === 'boolean') return <select {...p} onChange={set}><option value="">Not set</option><option value="true">Yes</option><option value="false">No</option></select>;
  if (f.type === 'select') return <select {...p} onChange={set}><option value="">None</option>{f.options?.map((o) => <option key={o} value={slug(o)}>{o}</option>)}</select>;
  if (f.type === 'relation') return <select {...p} onChange={set}><option value="">None</option>{TARGETS[f.target ?? 'companies'].rows.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>;
  return <input {...p} onChange={set} type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} step={f.type === 'number' ? 'any' : undefined} autoComplete="off" />;
}

function RelThread({ target }: { target: Target }) {
  return (
    <span className="rel-thread" aria-hidden="true">
      <svg width="64" height="20" viewBox="0 0 64 20" fill="none">
        <circle cx="3" cy="10" r="3" fill="var(--accent)" />
        <motion.path d="M6 10 C 24 10, 34 3, 58 10" stroke="var(--accent-2)" strokeWidth="1.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        <circle cx="61" cy="10" r="3" fill="var(--accent-2)" />
      </svg>
      <span className="rel-chip">{TARGETS[target].label}</span>
    </span>
  );
}

function FieldCard({ f, open, onToggle, api, backfillCount }: {
  f: Field; open: boolean; onToggle: () => void; backfillCount: number;
  api: { rename: (id: string, k: string) => Outcome; retype: (id: string, t: FType) => Outcome; require: (id: string) => Outcome; backfill: (id: string, v: string) => Outcome; archive: (id: string) => Outcome };
}) {
  const Icon = ICON[f.type];
  const [name, setName] = useState(f.key);
  const [to, setTo] = useState<FType>(f.type === 'text' ? 'number' : 'text');
  const [fill, setFill] = useState('');
  const [out, setOut] = useState<Outcome | null>(null);
  const run = (o: Outcome) => { setOut(o); if (o.ok && !o.refusal) setFill(''); };
  return (
    <motion.li layout initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 18 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }} className="fcard" data-open={open}>
      <div className="fcard-row">
        <span className="ficon"><Icon size={16} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {f.label}
            {f.required ? <span className="badge badge-req">Required</span> : null}
          </p>
          <p className="mono text-[12px] text-[color:var(--muted)]">{f.key} <span aria-hidden="true">/</span> {TYPE_LABEL[f.type]}{f.type === 'select' ? `: ${f.options?.join(', ')}` : ''}</p>
        </div>
        {f.type === 'relation' && f.target ? <RelThread target={f.target} /> : null}
        <button type="button" className="btn" aria-expanded={open} aria-controls={`edit-${f.id}`} onClick={onToggle}><Pencil size={14} aria-hidden="true" /> {open ? 'Close' : 'Edit'}<span className="sr-only"> {f.label}</span></button>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div id={`edit-${f.id}`} key="p" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="edit-grid">
              <div className="edit-cell">
                <label htmlFor={`rn-${f.id}`} className="lbl">API name</label>
                <div className="flex gap-2"><input id={`rn-${f.id}`} className="inp mono" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /><button type="button" className="btn" onClick={() => run(api.rename(f.id, name))}>Rename</button></div>
              </div>
              <div className="edit-cell">
                <label htmlFor={`ty-${f.id}`} className="lbl">Type</label>
                <div className="flex gap-2"><select id={`ty-${f.id}`} className="inp" value={to} onChange={(e) => setTo(e.target.value as FType)}>{TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select><button type="button" className="btn" onClick={() => run(api.retype(f.id, to))}>Change type</button></div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              <button type="button" className="btn btn-accent" onClick={() => run(api.require(f.id))}>{f.required ? 'Make optional' : 'Make required'}</button>
              <button type="button" className="btn" onClick={() => run(api.archive(f.id))}><Archive size={14} aria-hidden="true" /> Archive</button>
            </div>
            <div role="status" aria-live="polite" className="px-4 pb-4">
              {out ? (
                <div className={out.ok ? 'note note-ok' : 'note note-bad'}>
                  <p>{out.ok ? <Check size={14} className="mr-1 inline" aria-hidden="true" /> : <X size={14} className="mr-1 inline" aria-hidden="true" />}{out.text}</p>
                  {out.refusal && out.refusal.offenders.length ? <p className="mono mt-1 text-[12px]">Offenders: {out.refusal.offenders.join(', ')}</p> : null}
                  {out.refusal?.backfillable ? (
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <div className="min-w-[10rem] flex-1"><label htmlFor={`bf-${f.id}`} className="lbl">Backfill value for {backfillCount} record{backfillCount === 1 ? '' : 's'}</label><ValueInput f={f} id={`bf-${f.id}`} value={fill} onChange={setFill} /></div>
                      <button type="button" className="btn btn-primary" onClick={() => run(api.backfill(f.id, fill))}>Apply with backfill</button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

export function Bench() {
  const [epoch, setEpoch] = useState(0);
  return <BenchInner key={epoch} reset={() => setEpoch((e) => e + 1)} />;
}

function BenchInner({ reset }: { reset: () => void }) {
  const [fields, setFields] = useState<Field[]>(initialFields);
  const [recs, setRecs] = useState<Rec[]>(initialRecs);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [filterNote, setFilterNote] = useState('');
  const [version, setVersion] = useState(4);
  const [openId, setOpenId] = useState<string | null>(null);
  const [ws, setWs] = useState<'home' | 'other'>('home');
  const [flags, setFlags] = useState({ saved: false, refused: false, backfilled: false, outsider: false });
  const [touched, setTouched] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ ids: string[]; n: number }>({ ids: [], n: 0 });
  const counter = useRef(5);
  const act = active(fields);

  // add field form
  const [nl, setNl] = useState('Purchase date');
  const [nt, setNt] = useState<FType>('date');
  const [ntar, setNtar] = useState<Target>('companies');
  const [addErr, setAddErr] = useState('');
  // generated form
  const [vals, setVals] = useState<Record<string, string>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const firstRef = useRef<HTMLDivElement>(null);
  // filter bar
  const [fid, setFid] = useState('');
  const [op, setOp] = useState<Op>('eq');
  const [fv, setFv] = useState('');
  const [fErr, setFErr] = useState('');
  // other workspace
  const [name, setName] = useState('assets');
  const [probe, setProbe] = useState<string | null>(null);

  const bump = () => setVersion((v) => v + 1);
  const dropFilters = (id: string, why: string) => {
    const f = fields.find((x) => x.id === id);
    if (filters.some((x) => x.fieldId === id)) { setFilters((fs) => fs.filter((x) => x.fieldId !== id)); setFilterNote(`The filter on ${f?.label} was removed because the field ${why}.`); }
  };
  const nowFlash = (ids: string[]) => setFlash((s) => ({ ids, n: s.n + 1 }));

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    const r = addField(fields, nl, nt, ntar);
    if (!r.ok) return setAddErr(r.refusal.message);
    setAddErr('');
    setFields((fs) => [...fs, r.value]);
    bump();
    setNl('');
    setOpenId(null);
  };

  const api = {
    rename: (id: string, key: string): Outcome => {
      const r = rename(fields, id, key);
      if (!r.ok) return { ok: false, text: r.refusal.message };
      setFields((fs) => fs.map((f) => (f.id === id ? { ...f, key: r.value } : f)));
      bump();
      return { ok: true, text: `Renamed to ${r.value}. The stored key was rewritten in ${recs.length} records.` };
    },
    retype: (id: string, to: FType): Outcome => {
      const f = fields.find((x) => x.id === id)!;
      const r = retype(f, to, recs);
      if (!r.ok) return { ok: false, text: r.refusal.message, refusal: { ...r.refusal, backfillable: false } };
      setFields((fs) => fs.map((x) => (x.id === id ? r.value.field : x)));
      setRecs(r.value.recs);
      dropFilters(id, 'changed type');
      bump();
      return { ok: true, text: `${f.label} is now ${TYPE_LABEL[to]}. Existing values were converted without loss.` };
    },
    require: (id: string): Outcome => {
      const f = fields.find((x) => x.id === id)!;
      if (f.required) { setFields((fs) => fs.map((x) => (x.id === id ? { ...x, required: false } : x))); bump(); return { ok: true, text: `${f.label} is optional again.` }; }
      const c = checkRequired(f, recs);
      if (!c.ok) { setFlags((s) => ({ ...s, refused: true })); return { ok: false, text: c.refusal.message, refusal: c.refusal }; }
      setFields((fs) => fs.map((x) => (x.id === id ? { ...x, required: true } : x)));
      bump();
      return { ok: true, text: `${f.label} is required. Every record already had a value.` };
    },
    backfill: (id: string, rawValue: string): Outcome => {
      const f = fields.find((x) => x.id === id)!;
      const p = parse({ ...f, required: true }, rawValue);
      if (!p.ok) return { ok: false, text: p.msg };
      const ids = recs.filter((r) => isEmpty(r.v[id])).map((r) => r.id);
      setRecs((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, v: { ...r.v, [id]: p.value } } : r)));
      setFields((fs) => fs.map((x) => (x.id === id ? { ...x, required: true } : x)));
      setFlags((s) => ({ ...s, backfilled: true }));
      setTouched(ids[0] ?? null);
      nowFlash(ids);
      bump();
      return { ok: true, text: `Backfilled ${ids.length} record${ids.length === 1 ? '' : 's'} with ${show(f, p.value)} and made ${f.label} required, in one change.` };
    },
    archive: (id: string): Outcome => {
      const f = fields.find((x) => x.id === id)!;
      setFields((fs) => fs.map((x) => (x.id === id ? { ...x, archived: true } : x)));
      dropFilters(id, 'was archived');
      setOpenId(null);
      bump();
      return { ok: true, text: `${f.label} archived. Its values are kept.` };
    },
  };

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, Val> = {};
    const bad: Record<string, string> = {};
    for (const f of act) {
      const p = parse(f, vals[f.id] ?? '');
      if (p.ok) next[f.id] = p.value; else bad[f.id] = p.msg;
    }
    setErrs(bad);
    const firstBad = act.find((f) => bad[f.id]);
    if (firstBad) { setSaved(''); document.getElementById(`in-${firstBad.id}`)?.focus(); return; }
    let id = editing;
    if (id) setRecs((rs) => rs.map((r) => (r.id === id ? { ...r, v: { ...r.v, ...next } } : r)));
    else { id = `r${++counter.current}`; setRecs((rs) => [{ id: id!, v: next }, ...rs]); }
    setSaved(`${editing ? 'Updated' : 'Saved'} ${String(next.f_serial ?? id)}. It is in the list below; no build and no restart happened.`);
    setTouched(id); nowFlash([id]); setVals({}); setEditing(null);
    setFlags((s) => ({ ...s, saved: true }));
  };
  const onEdit = (r: Rec) => {
    setEditing(r.id);
    setVals(Object.fromEntries(act.map((f) => [f.id, raw(r.v[f.id])])));
    setErrs({}); setSaved('');
    firstRef.current?.scrollIntoView({ block: 'nearest' });
    document.getElementById(`in-${act[0]?.id}`)?.focus();
  };

  const ff = act.find((f) => f.id === fid) ?? act[0];
  const ops = ff ? OPS[ff.type] : [];
  const curOp = ops.some((o) => o.op === op) ? op : ops[0]?.op;
  const onFilter = (e: FormEvent) => {
    e.preventDefault();
    if (!ff || !curOp) return;
    if (curOp !== 'isNull' && fv.trim() === '') return setFErr('Enter a value to filter by.');
    setFErr(''); setFilterNote('');
    setFilters((fs) => [...fs, { id: `q${Date.now()}`, fieldId: ff.id, op: curOp, value: curOp === 'isNull' ? '' : fv }]);
    setFv('');
  };
  const rows = recs.filter((r) => filters.every((q) => { const f = fields.find((x) => x.id === q.fieldId); return f ? matches(f, r, q) : true; }));
  const inspected = recs.find((r) => r.id === touched) ?? recs[0];
  const stepsDone = [act.some((f) => f.type === 'date'), flags.saved, flags.refused, flags.backfilled, flags.outsider];
  const cur = stepsDone.findIndex((d) => !d);
  const backfillCount = (f: Field) => recs.filter((r) => isEmpty(r.v[f.id])).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="bench" id="bench-root">
        <TourLabel className="tour-label" />
        <div className="bench-bar">
          <div className="seg" role="group" aria-label="Workspace">
            <button type="button" aria-pressed={ws === 'home'} onClick={() => setWs('home')}>Meridian IT <span className="mono text-[11px] opacity-80">owner</span></button>
            <button type="button" aria-pressed={ws === 'other'} onClick={() => { setWs('other'); setFlags((s) => ({ ...s, outsider: true })); }}>Another workspace</button>
          </div>
          <p className="mono text-[12px] text-[color:var(--muted)]" aria-live="polite">assets <motion.span key={version} className="ver" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>schema v{version}</motion.span></p>
          <button type="button" className="btn ml-auto" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> Reset the bench</button>
        </div>

        <ol className="steps" aria-label="Tour steps">
          {STEPS.map((s, i) => (
            <li key={s.name} data-done={stepsDone[i]} data-cur={i === cur}>
              <span className="step-dot">{stepsDone[i] ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
              <span className="step-name">{s.name}<span className="sr-only">{stepsDone[i] ? ' (done)' : i === cur ? ' (current step)' : ''}</span></span>
            </li>
          ))}
        </ol>
        <p className="hint" aria-live="polite">{cur === -1 ? 'All five steps done. The same walk-through runs against PostgreSQL in the real app; edit anything here to keep exploring, or reset.' : STEPS[cur].hint}</p>

        {ws === 'other' ? (
          <div className="other">
            <h3 className="h3">Another workspace (a different tenant)</h3>
            <p className="text-[color:var(--muted)]">Collections in this workspace</p>
            <p className="empty">No collections yet. Nothing from Meridian IT is listed here.</p>
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setProbe(name.trim()); }}>
              <div className="min-w-[12rem] flex-1"><label htmlFor="probe" className="lbl">Open a collection by name</label><input id="probe" className="inp mono" value={name} onChange={(e) => { setName(e.target.value); setProbe(null); }} autoComplete="off" /></div>
              <button type="submit" className="btn btn-primary">Open it</button>
            </form>
            <div role="status" aria-live="polite">
              {probe !== null ? <div className="note note-bad mt-4"><p>Not found. There is no collection named {probe || '(blank)'} in this workspace, so there are no fields, forms or records to see.</p></div> : null}
            </div>
            <p className="mt-4 text-[13px] text-[color:var(--muted)]">In the real app this is checked with guessed ids and names on 11 data routes and 5 schema routes, with the same collection name in two workspaces, and with raw-SQL composite foreign keys.</p>
          </div>
        ) : (
          <div className="bench-grid">
            <section aria-labelledby="canvas-h" className="panel canvas-sticky">
              <div className="panel-head"><h3 id="canvas-h" className="h3">Schema canvas</h3><span className="mono text-[12px] text-[color:var(--muted)]">Assets, a logical collection</span></div>
              <ul className="fields">
                <AnimatePresence initial={false}>
                  {act.map((f) => (
                    <FieldCard key={f.id} f={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} api={api} backfillCount={backfillCount(f)} />
                  ))}
                </AnimatePresence>
              </ul>
              {fields.some((f) => f.archived) ? (
                <p className="px-4 pb-3 text-[13px] text-[color:var(--muted)]">
                  Archived (values kept):{' '}
                  {fields.filter((f) => f.archived).map((f) => (
                    <button key={f.id} type="button" className="link-btn" onClick={() => { setFields((fs) => fs.map((x) => (x.id === f.id ? { ...x, archived: false } : x))); bump(); }}>Restore {f.label}</button>
                  ))}
                </p>
              ) : null}
              <form className="add" onSubmit={onAdd} noValidate>
                <h4 className="lbl-h">Add a field</h4>
                <div className="add-grid">
                  <div><label htmlFor="nl" className="lbl">Label</label><input id="nl" className="inp" value={nl} onChange={(e) => setNl(e.target.value)} autoComplete="off" aria-describedby="add-err" /></div>
                  <div><label htmlFor="nt" className="lbl">Type</label><select id="nt" className="inp" value={nt} onChange={(e) => setNt(e.target.value as FType)}>{TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select></div>
                  {nt === 'relation' ? <div><label htmlFor="ntar" className="lbl">Links to</label><select id="ntar" className="inp" value={ntar} onChange={(e) => setNtar(e.target.value as Target)}>{(Object.keys(TARGETS) as Target[]).map((t) => <option key={t} value={t}>{TARGETS[t].label}</option>)}</select></div> : null}
                  <button type="submit" className="btn btn-primary self-end"><Plus size={14} aria-hidden="true" /> Add field</button>
                </div>
                <p id="add-err" role="alert" className="err">{addErr}</p>
              </form>
            </section>

            <div className="grid min-w-0 gap-4">
              <section aria-labelledby="form-h" className="panel" ref={firstRef}>
                <div className="panel-head"><h3 id="form-h" className="h3">Generated form</h3><motion.span key={version} className="regen" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>{act.length} fields, v{version}</motion.span></div>
                <form className="gform" onSubmit={onSave} noValidate>
                  {editing ? <p className="note note-ok">Editing {recLabel(recs.find((r) => r.id === editing)!)}. <button type="button" className="link-btn" onClick={() => { setEditing(null); setVals({}); setErrs({}); }}>Cancel</button></p> : null}
                  <div className="gform-grid">
                    <AnimatePresence initial={false}>
                      {act.map((f) => (
                        <motion.div key={f.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                          <label htmlFor={`in-${f.id}`} className="lbl lbl-row"><span>{f.label}{f.required ? ' (required)' : ''}</span><span className="mono text-[#939fac]">{f.key}</span></label>
                          <ValueInput f={f} id={`in-${f.id}`} value={vals[f.id] ?? ''} onChange={(v) => setVals((s) => ({ ...s, [f.id]: v }))} invalid={!!errs[f.id]} describedBy={errs[f.id] ? `er-${f.id}` : undefined} />
                          {errs[f.id] ? <p id={`er-${f.id}`} className="err">{errs[f.id]}</p> : null}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" className="btn btn-primary">{editing ? 'Save changes' : 'Save record'}</button>
                    <p role="status" aria-live="polite" className="text-[13px] text-[color:var(--accent-2)]">{saved}</p>
                  </div>
                </form>
              </section>

              <section aria-labelledby="list-h" className="panel">
                <div className="panel-head"><h3 id="list-h" className="h3">Generated filters and list</h3><span className="mono text-[12px] text-[color:var(--muted)]">{filters.length} of {MAX_FILTERS} filters</span></div>
                <form className="fbar" onSubmit={onFilter} noValidate>
                  <div><label htmlFor="ff-f" className="lbl">Field</label><select id="ff-f" className="inp" value={ff?.id ?? ''} onChange={(e) => { setFid(e.target.value); setFv(''); setFErr(''); }}>{act.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></div>
                  <div><label htmlFor="ff-o" className="lbl">Condition</label><select id="ff-o" className="inp" value={curOp} onChange={(e) => setOp(e.target.value as Op)}>{ops.map((o) => <option key={o.op} value={o.op}>{o.label}</option>)}</select></div>
                  {ff && curOp !== 'isNull' ? <div><label htmlFor="ff-v" className="lbl">Value</label><ValueInput f={{ ...ff, required: false }} id="ff-v" value={fv} onChange={setFv} invalid={!!fErr} describedBy="ff-err" /></div> : <div />}
                  <button type="submit" className="btn self-end" disabled={filters.length >= MAX_FILTERS}>Add filter</button>
                </form>
                <p id="ff-err" role="alert" className="err px-4">{fErr}</p>
                <div role="status" aria-live="polite" className="px-4 text-[13px] text-[color:var(--muted)]">{filterNote}</div>
                {filters.length ? (
                  <ul className="chips">
                    {filters.map((q) => { const f = fields.find((x) => x.id === q.fieldId)!; const o = OPS[f.type].find((x) => x.op === q.op)!; const t = `${f.label} ${o.label}${q.op === 'isNull' ? '' : ` ${show(f, q.value)}`}`; return (
                      <li key={q.id} className="chip"><span>{t}</span><button type="button" aria-label={`Remove filter ${t}`} onClick={() => setFilters((fs) => fs.filter((x) => x.id !== q.id))}><X size={14} aria-hidden="true" /></button></li>
                    ); })}
                  </ul>
                ) : null}
                {/* a scrollable region must be keyboard focusable (axe scrollable-region-focusable) */}
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
                <div className="tbl-wrap" role="region" aria-label="Assets records" tabIndex={0}>
                  <table className="tbl">
                    <thead><tr>{act.map((f) => <th key={f.id} scope="col">{f.label}</th>)}<th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                    <tbody>
                      <AnimatePresence initial={false}>
                        {rows.map((r) => {
                          const hot = flash.ids.includes(r.id);
                          return (
                            <motion.tr key={hot ? `${r.id}-${flash.n}` : r.id} initial={hot ? { backgroundColor: 'rgba(61,220,151,0.32)' } : { opacity: 0 }} animate={hot ? { backgroundColor: 'rgba(61,220,151,0)' } : { opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: hot ? 1.4 : 0.25 }}>
                              {act.map((f) => <td key={f.id}>{isEmpty(r.v[f.id]) ? <span className="blank">empty</span> : f.type === 'select' ? <span className="badge">{show(f, r.v[f.id])}</span> : show(f, r.v[f.id])}</td>)}
                              <td className="text-right"><button type="button" className="btn" onClick={() => onEdit(r)}>Edit<span className="sr-only"> {recLabel(r)}</span></button></td>
                            </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
                <p className="px-4 pb-4 pt-2 text-[13px] text-[color:var(--muted)]" role="status" aria-live="polite">
                  {rows.length ? `${rows.length} matching record${rows.length === 1 ? '' : 's'}` : <>No records match these filters. <button type="button" className="link-btn" onClick={() => setFilters([])}>Clear filters</button></>}
                </p>
              </section>

              <section aria-labelledby="json-h" className="panel">
                <div className="panel-head"><h3 id="json-h" className="h3">How one record is stored</h3><span className="mono text-[12px] text-[color:var(--muted)]">{inspected ? recLabel(inspected) : ''}</span></div>
                {inspected ? (
                  <pre className="json" aria-label="Stored JSON of the most recently touched record">
                    {'{\n'}
                    {act.filter((f) => f.type !== 'relation').map((f, i, a) => (
                      <span key={f.id}>{'  '}<span className="jk">&quot;{f.key}&quot;</span>: {JSON.stringify(stored(f, inspected.v[f.id]))}{i < a.length - 1 ? ',' : ''}{'\n'}</span>
                    ))}
                    {'}'}
                  </pre>
                ) : null}
                {inspected ? act.filter((f) => f.type === 'relation').map((f) => (
                  <p key={f.id} className="mono rel-line"><span className="jk">{f.key}</span> is a separate link row to {isEmpty(inspected.v[f.id]) ? 'nothing' : show(f, inspected.v[f.id])}, kept out of the JSON so the database can enforce it.</p>
                )) : null}
                <p className="px-4 pb-4 pt-2 text-[13px] text-[color:var(--muted)]">Renaming a field rewrites this key in every record. No SQL table or column is created for the collection.</p>
              </section>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
