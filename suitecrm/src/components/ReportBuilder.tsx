/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- scrollable regions (wide tables, code blocks) must be keyboard focusable so they can be scrolled without a mouse */
'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { TourLabel } from '@showcase/kit';
import {
  AS_OF, BUCKETS, CATALOG, DEFAULT_DEF, ENTITIES, MAX_GROUPS, OWNERS, PRESETS, PRESET_LABEL, REFUSED_EXAMPLES, SCOPES,
  generate, isMoney, metricLabel, money, run, validate,
  type Bucket, type Entity, type FieldDef, type Fn, type Op, type Preset, type ReportDef, type Scalar, type Scope,
} from '../lib/report-model';

const DATA = generate();
const sizes = { accounts: DATA.ACCOUNT.length, contacts: DATA.CONTACT.length, opportunities: DATA.OPPORTUNITY.length };

const entries = (e: Entity, can: 'group' | 'filter' | 'aggregate') => Object.entries(CATALOG[e].fields).filter(([, f]) => f[can]);
const dateFields = (e: Entity) => Object.entries(CATALOG[e].fields).filter(([, f]) => f.kind === 'date');
const OPS: Record<string, Op[]> = { enum: ['eq', 'ne', 'in'], number: ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'], date: ['eq', 'gt', 'gte', 'lt', 'lte'], id: ['eq', 'ne'], text: [] };
const opLabel = (k: string, op: Op) => (k === 'enum' || k === 'id' ? { eq: 'is', ne: 'is not', in: 'is one of' }[op as 'eq' | 'ne' | 'in'] : { eq: '=', ne: '!=', gt: '>', gte: '>=', lt: '<', lte: '<=', in: 'in' }[op]);
const defaultValue = (f: FieldDef): Scalar => (f.kind === 'enum' ? f.values![0]! : f.kind === 'number' ? 5000000 : f.kind === 'date' ? '2026-01-01' : OWNERS[0]);
const fresh = (entity: Entity): ReportDef => {
  const g = entries(entity, 'group').find(([, f]) => f.kind === 'enum')![0];
  return { entity, filters: [], groupBy: [{ field: g }], metrics: [{ fn: 'count' }], limit: 100, sort: { by: 'metric', dir: 'desc' } };
};
const QUICK: { label: string; def: ReportDef }[] = [
  { label: 'Pipeline by stage and region', def: DEFAULT_DEF },
  { label: 'Won amount by industry, last 365 days', def: { entity: 'OPPORTUNITY', filters: [{ field: 'stage', op: 'eq', value: 'WON' }], groupBy: [{ field: 'accountIndustry' }], metrics: [{ fn: 'count' }, { fn: 'sum', field: 'amountCents' }, { fn: 'avg', field: 'amountCents' }], timeRange: { field: 'wonAt', preset: 'last365' }, sort: { by: 'metric', dir: 'desc' }, limit: 100 } },
  { label: 'New contacts per quarter and source', def: { entity: 'CONTACT', filters: [], groupBy: [{ field: 'createdAt', bucket: 'quarter' }, { field: 'source' }], metrics: [{ fn: 'count' }], sort: { by: 'group', dir: 'asc' }, limit: 100 } },
];
const SORTS = [
  { id: 'md', label: 'Biggest first', v: { by: 'metric', dir: 'desc' } },
  { id: 'ma', label: 'Smallest first', v: { by: 'metric', dir: 'asc' } },
  { id: 'ga', label: 'Group A to Z', v: { by: 'group', dir: 'asc' } },
  { id: 'gd', label: 'Group Z to A', v: { by: 'group', dir: 'desc' } },
] as const;

export function ReportBuilder() {
  const uid = useId();
  const [def, setDef] = useState<ReportDef>(DEFAULT_DEF);
  const [scope, setScope] = useState<Scope>('owner');
  const [probe, setProbe] = useState<number | null>(null);
  const out = useRef<HTMLDivElement>(null);

  const problems = useMemo(() => validate(def), [def]);
  const result = useMemo(() => (problems.length ? null : run(def, DATA, scope)), [def, problems, scope]);
  const probeProblems = probe === null ? [] : validate(REFUSED_EXAMPLES[probe]!.def);

  useEffect(() => {
    if (!result || !out.current) return;
    const el = out.current;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(el.querySelectorAll('.bar__fill'), { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power3.out', stagger: 0.012, transformOrigin: '0 50%', clearProps: 'transform' });
      gsap.fromTo(el.querySelectorAll('tbody tr'), { opacity: 0.2 }, { opacity: 1, duration: 0.35, stagger: 0.008, clearProps: 'opacity' });
    });
    return () => mm.revert();
  }, [result]);

  const set = (p: Partial<ReportDef>) => (setProbe(null), setDef((d) => ({ ...d, ...p })));
  const fields = CATALOG[def.entity].fields;
  const aggFields = entries(def.entity, 'aggregate');
  const fnOptions: Fn[] = aggFields.length ? ['count', 'sum', 'avg', 'min', 'max'] : ['count'];
  const max = result ? Math.max(1, ...result.groups.map((g) => g.values[0]!)) : 1;
  const fmt = (i: number, v: number) => (isMoney(def.metrics[i]!) ? money(v) : v.toLocaleString('en-US'));
  const sortId = SORTS.find((s) => s.v.by === (def.sort?.by ?? 'metric') && s.v.dir === (def.sort?.dir ?? 'desc'))!.id;

  const fragments: [string, string, string][] = [];
  const addFrag = (name: string, role: string) => fields[name] && !fragments.some((f) => f[0] === name && f[2] === role) && fragments.push([name, fields[name]!.sql, role]);
  def.groupBy.forEach((g) => addFrag(g.field, g.bucket ? `group, ${g.bucket}` : 'group'));
  def.metrics.forEach((m) => m.field && addFrag(m.field, m.fn));
  def.filters.forEach((f) => addFrag(f.field, 'filter'));
  if (def.timeRange) addFrag(def.timeRange.field, 'time range');
  const bound = def.filters.map((f) => (Array.isArray(f.value) ? f.value.map((x) => `'${x}'`).join(', ') : typeof f.value === 'number' ? String(f.value) : `'${f.value}'`));
  if (def.timeRange) bound.push(def.timeRange.preset ? `${PRESET_LABEL[def.timeRange.preset].toLowerCase()} resolved to two dates` : `${def.timeRange.from ?? '-'} to ${def.timeRange.to ?? '-'}`);

  return (
    <div className="rb">
      <TourLabel className="tour-label">
        Product tour: illustrative, uses synthetic data, and is not connected to the application or any backend. The numbers below are computed in your browser from {sizes.contacts} contacts, {sizes.opportunities} opportunities and {sizes.accounts} accounts that a seeded function generates; this demo table is not the 100,000-contact benchmark data.
      </TourLabel>

      <div className="rb__quick" role="group" aria-label="Start from an example">
        <span className="rb__quick-l mono">Start from</span>
        {QUICK.map((q) => (
          <button key={q.label} type="button" className="chip" onClick={() => (setProbe(null), setDef(q.def))}>{q.label}</button>
        ))}
      </div>

      <div className="rb__grid">
        <form className="rb__form" onSubmit={(e) => e.preventDefault()} aria-label="Report definition">
          <div className="field">
            <label htmlFor={`${uid}-e`}>Report on</label>
            <select id={`${uid}-e`} value={def.entity} onChange={(e) => (setProbe(null), setDef(fresh(e.target.value as Entity)))}>
              {ENTITIES.map((e) => <option key={e} value={e}>{CATALOG[e].label}</option>)}
            </select>
          </div>

          <fieldset className="field">
            <legend>Filters</legend>
            {def.filters.length === 0 ? <p className="hint">No filters: every record this scope can see counts.</p> : null}
            {def.filters.map((f, i) => {
              const fd = fields[f.field]!;
              const upd = (p: Partial<ReportDef['filters'][number]>) => set({ filters: def.filters.map((x, j) => (j === i ? { ...x, ...p } : x)) });
              return (
                <div className="row" key={i}>
                  <select aria-label={`Filter ${i + 1} field`} value={f.field} onChange={(e) => { const nf = fields[e.target.value]!; upd({ field: e.target.value, op: OPS[nf.kind]![0]!, value: defaultValue(nf) }); }}>
                    {entries(def.entity, 'filter').map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
                  </select>
                  <select aria-label={`Filter ${i + 1} operator`} value={f.op} onChange={(e) => { const op = e.target.value as Op; upd({ op, value: op === 'in' ? [Array.isArray(f.value) ? f.value[0]! : f.value] : Array.isArray(f.value) ? f.value[0]! : f.value }); }}>
                    {OPS[fd.kind]!.map((o) => <option key={o} value={o}>{opLabel(fd.kind, o)}</option>)}
                  </select>
                  {fd.kind === 'enum' && f.op === 'in' ? (
                    <div className="checks" role="group" aria-label={`Filter ${i + 1} values`}>
                      {fd.values!.map((v) => {
                        const cur = Array.isArray(f.value) ? f.value : [f.value];
                        return (
                          <label key={v} className="check">
                            <input type="checkbox" checked={cur.includes(v)} onChange={(e) => { const n = e.target.checked ? [...cur, v] : cur.filter((x) => x !== v); if (n.length) upd({ value: n }); }} />
                            <span>{v}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : fd.kind === 'enum' || fd.kind === 'id' ? (
                    <select aria-label={`Filter ${i + 1} value`} value={String(f.value)} onChange={(e) => upd({ value: e.target.value })}>
                      {(fd.kind === 'enum' ? fd.values! : OWNERS).map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  ) : fd.kind === 'number' ? (
                    <input type="number" step={1} aria-label={`Filter ${i + 1} value in cents`} value={Number(f.value)} onChange={(e) => upd({ value: Math.trunc(Number(e.target.value) || 0) })} />
                  ) : (
                    <input type="date" aria-label={`Filter ${i + 1} date`} value={String(f.value)} onChange={(e) => upd({ value: e.target.value })} />
                  )}
                  {fd.kind === 'number' ? <span className="hint mono">= {money(Number(f.value))}</span> : null}
                  <button type="button" className="btn btn--ghost" onClick={() => set({ filters: def.filters.filter((_, j) => j !== i) })} aria-label={`Remove filter ${i + 1}`}>Remove</button>
                </div>
              );
            })}
            <button type="button" className="btn" disabled={def.filters.length >= 4} onClick={() => { const [k, f] = entries(def.entity, 'filter')[0]!; set({ filters: [...def.filters, { field: k, op: OPS[f.kind]![0]!, value: defaultValue(f) }] }); }}>Add filter</button>
          </fieldset>

          <fieldset className="field">
            <legend>Time range</legend>
            <div className="row">
              <select aria-label="Time range field" value={def.timeRange?.field ?? ''} onChange={(e) => set({ timeRange: e.target.value ? { field: e.target.value, preset: def.timeRange?.preset ?? 'last365', from: def.timeRange?.from, to: def.timeRange?.to } : undefined })}>
                <option value="">All time</option>
                {dateFields(def.entity).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
              </select>
              {def.timeRange ? (
                <select aria-label="Time range preset" value={def.timeRange.preset ?? 'custom'} onChange={(e) => set({ timeRange: { field: def.timeRange!.field, ...(e.target.value === 'custom' ? { from: '2026-01-01', to: AS_OF } : { preset: e.target.value as Preset }) } })}>
                  {PRESETS.map((p) => <option key={p} value={p}>{PRESET_LABEL[p]}</option>)}
                  <option value="custom">Custom dates</option>
                </select>
              ) : null}
            </div>
            {def.timeRange && !def.timeRange.preset ? (
              <div className="row">
                <label className="inline">From <input type="date" value={def.timeRange.from ?? ''} onChange={(e) => set({ timeRange: { ...def.timeRange!, from: e.target.value || undefined } })} /></label>
                <label className="inline">To <input type="date" value={def.timeRange.to ?? ''} onChange={(e) => set({ timeRange: { ...def.timeRange!, to: e.target.value || undefined } })} /></label>
              </div>
            ) : null}
            <p className="hint">Presets count back from the demo&apos;s fixed date, {AS_OF}, so the same click always gives the same answer.</p>
          </fieldset>

          <fieldset className="field">
            <legend>Group by (up to two)</legend>
            {def.groupBy.map((g, i) => {
              const gd = fields[g.field]!;
              const upd = (p: { field?: string; bucket?: Bucket }) => set({ groupBy: def.groupBy.map((x, j) => (j === i ? { field: p.field ?? x.field, bucket: p.bucket } : x)) });
              return (
                <div className="row" key={i}>
                  <select aria-label={`Grouping ${i + 1} field`} value={g.field} onChange={(e) => upd({ field: e.target.value, bucket: fields[e.target.value]!.kind === 'date' ? 'month' : undefined })}>
                    {entries(def.entity, 'group').filter(([k]) => k === g.field || !def.groupBy.some((x) => x.field === k)).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
                  </select>
                  {gd.kind === 'date' ? (
                    <select aria-label={`Grouping ${i + 1} bucket`} value={g.bucket ?? 'month'} onChange={(e) => upd({ bucket: e.target.value as Bucket })}>
                      {BUCKETS.map((b) => <option key={b} value={b}>by {b}</option>)}
                    </select>
                  ) : null}
                  <button type="button" className="btn btn--ghost" onClick={() => set({ groupBy: def.groupBy.filter((_, j) => j !== i) })} aria-label={`Remove grouping ${i + 1}`}>Remove</button>
                </div>
              );
            })}
            {def.groupBy.length === 0 ? <p className="hint">No grouping: one total row.</p> : null}
            <button type="button" className="btn" disabled={def.groupBy.length >= 2} onClick={() => { const [k, f] = entries(def.entity, 'group').find(([k]) => !def.groupBy.some((x) => x.field === k))!; set({ groupBy: [...def.groupBy, { field: k, bucket: f.kind === 'date' ? 'month' : undefined }] }); }}>Add grouping</button>
          </fieldset>

          <fieldset className="field">
            <legend>Measures (one to four)</legend>
            {def.metrics.map((m, i) => (
              <div className="row" key={i}>
                <select aria-label={`Measure ${i + 1} function`} value={m.fn} onChange={(e) => { const fn = e.target.value as Fn; set({ metrics: def.metrics.map((x, j) => (j === i ? (fn === 'count' ? { fn } : { fn, field: aggFields[0]![0] }) : x)) }); }}>
                  {fnOptions.map((fn) => <option key={fn} value={fn}>{{ count: 'Count', sum: 'Sum', avg: 'Average', min: 'Minimum', max: 'Maximum' }[fn]}</option>)}
                </select>
                {m.fn !== 'count' ? (
                  <select aria-label={`Measure ${i + 1} field`} value={m.field} onChange={(e) => set({ metrics: def.metrics.map((x, j) => (j === i ? { ...x, field: e.target.value } : x)) })}>
                    {aggFields.map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
                  </select>
                ) : null}
                <button type="button" className="btn btn--ghost" disabled={def.metrics.length <= 1} onClick={() => set({ metrics: def.metrics.filter((_, j) => j !== i) })} aria-label={`Remove measure ${i + 1}`}>Remove</button>
              </div>
            ))}
            <button type="button" className="btn" disabled={def.metrics.length >= 4 || !aggFields.length} onClick={() => set({ metrics: [...def.metrics, { fn: 'sum', field: aggFields[0]![0] }] })}>Add measure</button>
            {!aggFields.length ? <p className="hint">{CATALOG[def.entity].label} have no numeric field, so only Count exists. Pick Opportunities to sum amounts.</p> : null}
          </fieldset>

          <div className="row row--split">
            <div className="field">
              <label htmlFor={`${uid}-s`}>Order</label>
              <select id={`${uid}-s`} value={sortId} onChange={(e) => set({ sort: SORTS.find((s) => s.id === e.target.value)!.v })}>
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor={`${uid}-r`}>Run as</label>
              <select id={`${uid}-r`} value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
                {SCOPES.map((s) => <option key={s} value={s}>{s === 'owner' ? 'Workspace owner: sees everything' : `Member ${s.slice(7)}: own and unowned`}</option>)}
              </select>
            </div>
          </div>
        </form>

        <div className="rb__out" ref={out}>
          {probe !== null ? (
            <section className="refusal" aria-live="polite" aria-labelledby={`${uid}-rf`}>
              <h4 id={`${uid}-rf`}>Refused: {REFUSED_EXAMPLES[probe]!.label}</h4>
              <p className="hint">The form cannot build this definition, but an API caller could send it. The model checks every field name and value against the catalogue and reports all problems at once, so nothing reaches a query.</p>
              <pre className="code" tabIndex={0} aria-label="Definition that was refused">{JSON.stringify(REFUSED_EXAMPLES[probe]!.def, null, 1)}</pre>
              <ul className="problems">
                {probeProblems.map((p, i) => <li key={i}><span className="mono">{p.path}</span> {p.message}</li>)}
              </ul>
              <button type="button" className="btn" onClick={() => setProbe(null)}>Back to my report</button>
            </section>
          ) : result ? (
            <section aria-labelledby={`${uid}-h`}>
              <h4 id={`${uid}-h`} className="rb__h">{CATALOG[def.entity].label}{def.groupBy.length ? ` by ${def.groupBy.map((g) => fields[g.field]!.label.toLowerCase() + (g.bucket ? ` (${g.bucket})` : '')).join(' and ')}` : ', total'}</h4>
              <p className="hint" role="status">
                {result.matched === 0
                  ? 'No rows match this definition. Loosen a filter or the time range.'
                  : `${result.groups.length} group${result.groups.length === 1 ? '' : 's'} from ${result.matched} of ${result.scanned} rows this scope can see.${result.truncated ? ` Showing the first ${Math.min(def.limit, MAX_GROUPS)} groups.` : ''}`}
              </p>
              {result.matched > 0 && def.groupBy.length > 0 ? (
                <ul className="bars" aria-label={`${metricLabel(def.metrics[0]!, def.entity)} per group`}>
                  {result.groups.slice(0, 14).map((g, i) => (
                    <li key={i} className="bar">
                      <span className="bar__l">{g.key.join(' / ')}</span>
                      <span className="bar__t"><span className="bar__fill" style={{ width: `${Math.max(1.5, (g.values[0]! / max) * 100)}%` }} /></span>
                      <span className="bar__v mono">{fmt(0, g.values[0]!)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {result.groups.length > 14 ? <p className="hint">Bars show the first 14 groups; the table has all {result.groups.length}.</p> : null}
              <div className="table-wrap" role="region" aria-label="Report table, scrollable" tabIndex={0}>
                <table className="table">
                  <thead>
                    <tr>
                      {def.groupBy.map((g, i) => <th key={i} scope="col">{fields[g.field]!.label}</th>)}
                      {def.metrics.map((m, i) => <th key={i} scope="col" className="num">{metricLabel(m, def.entity)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {result.groups.map((g, r) => (
                      <tr key={r}>
                        {g.key.map((k, i) => <td key={i}>{k}</td>)}
                        {g.values.map((v, i) => <td key={i} className="num mono">{fmt(i, v)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row" colSpan={Math.max(1, def.groupBy.length)}>Total</th>
                      {result.total.map((v, i) => <td key={i} className="num mono">{fmt(i, v)}</td>)}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          ) : (
            <section className="refusal" aria-live="polite">
              <h4>This definition is not valid</h4>
              <ul className="problems">{problems.map((p, i) => <li key={i}><span className="mono">{p.path}</span> {p.message}</li>)}</ul>
            </section>
          )}
        </div>
      </div>

      <div className="rb__allow">
        <div>
          <h4>The allowlist for {CATALOG[def.entity].label.toLowerCase()}</h4>
          <p className="hint">Every field a report may use is named here: G group, F filter, A aggregate. There is no free-form field, expression, join or SQL box, and nothing else exists to choose.</p>
          <ul className="allow">
            {Object.entries(fields).map(([k, f]) => (
              <li key={k}>
                <span className="mono allow__k">{k}</span>
                <span>{f.label}</span>
                <span className="allow__tags mono" aria-label={`allowed for ${[f.group && 'grouping', f.filter && 'filtering', f.aggregate && 'aggregating'].filter(Boolean).join(', ')}`}>
                  {f.group ? 'G' : '-'}{f.filter ? 'F' : '-'}{f.aggregate ? 'A' : '-'}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>What this definition touches</h4>
          <p className="hint">The app looks each name up in its catalogue and uses the SQL constant written there. These fragments are copied from the catalogue; values are bound parameters, never text in the query.</p>
          <pre className="code" tabIndex={0} aria-label="Catalogue fragments used by the definition">
            {fragments.length ? fragments.map(([n, sql, role]) => `${n.padEnd(16)} ${sql.padEnd(18)} ${role}`).join('\n') : 'count only: no field name is used'}
            {`\n\nbound values     ${bound.length ? bound.map((b, i) => `$${i + 1} = ${b}`).join('; ') : 'none'}`}
          </pre>
        </div>
        <div>
          <h4>Try a definition it must refuse</h4>
          <p className="hint">These cannot be built with the form above. Each one is checked by the same model.</p>
          <div className="stack">
            {REFUSED_EXAMPLES.map((x, i) => (
              <button key={x.label} type="button" className="btn btn--left" aria-pressed={probe === i} onClick={() => setProbe(i)}>{x.label}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
