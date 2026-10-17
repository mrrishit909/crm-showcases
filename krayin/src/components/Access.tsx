'use client';
import { useState } from 'react';
import { TourLabel } from '@showcase/kit';
import {
  BASE_RULES, LEADS, PERMS, PROBES, ROLES, ROLE_ORDER, TEAMS, decide, grantOf, grantText, runProbe, scopeOfLead, visibleLeads,
  type Lead, type Perm, type ProbeResult, type RoleId, type Probe,
} from '../lib/model';

export function RoleTabs({ role, onRole, label = 'Acting as' }: { role: RoleId; onRole: (r: RoleId) => void; label?: string }) {
  return (
    <div className="roletabs" role="group" aria-label={label}>
      <span className="rt-label mono" aria-hidden="true">{label}</span>
      {ROLE_ORDER.map((r) => (
        <button key={r} type="button" aria-pressed={role === r} onClick={() => onRole(r)}>
          <span>{ROLES[r].label}</span>
          <small>{ROLES[r].person}</small>
        </button>
      ))}
    </div>
  );
}

const csvCell = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

// ---------------------------------------------------------------------------------------------- leads, as the role sees them
export function LeadsDesk({ role }: { role: RoleId }) {
  const [leads, setLeads] = useState<Lead[]>(LEADS);
  const [cursor, setCursor] = useState<string | undefined>();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [pick, setPick] = useState(false);
  const [owner, setOwner] = useState('');
  const [msg, setMsg] = useState('');
  const r = ROLES[role];
  const rows = visibleLeads(role, leads);
  const can = (k: string) => grantOf(role, k) !== undefined;
  const nav = ['Dashboard', 'Leads', 'Opportunities', 'Organizations', 'Contacts', ...(can('routing.manage') ? ['Routing'] : []), ...(can('access.manage') ? ['Access'] : []), ...(can('audit.read') ? ['Audit'] : [])];
  const teamReps = r.team ? TEAMS[r.team].reps : [];
  const hidden = [
    leads.length - rows.length > 0 ? `${leads.length - rows.length} of ${leads.length} leads are not in the list (outside lead.read: ${grantText(grantOf(role, 'lead.read'), PERMS[10]!)})` : null,
    !can('lead.export') ? 'Export CSV button (needs lead.export)' : null,
    !can('lead.reassign') ? 'Reassign (needs lead.reassign)' : null,
    !can('lead.create') ? 'New lead button (needs lead.create)' : null,
    !can('routing.manage') ? 'Routing link (needs routing.manage)' : null,
    !can('access.manage') ? 'Access link (needs access.manage)' : null,
    !can('audit.read') ? 'Audit link (needs audit.read)' : null,
  ].filter((x): x is string => !!x);

  const exportCsv = () => {
    const body = ['company,territory,source,status,owner,team', ...rows.map((l) => [l.company, l.territory, l.source, l.status, l.owner, TEAMS[l.team].name].map(csvCell).join(','))].join('\r\n') + '\r\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
    a.download = 'synthetic-leads.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg(`Exported ${rows.length} rows: only the ${r.label} scope, never the whole table.`);
  };
  const newLead = () => {
    const d = decide(BASE_RULES, new Set(), { east: cursor }, { territory: 'NY', employees: 50, source: 'WEB' });
    const l: Lead = { id: `n${leads.length + 1}`, company: `Synthetic lead ${leads.length - LEADS.length + 1}`, territory: 'NY', source: 'WEB', status: 'New', owner: d.rep!, team: d.team! };
    setCursor(d.rep!);
    setLeads((x) => [l, ...x]);
    const mine = scopeOfLead(role, 'lead.read', l);
    setMsg(`Created for NY, 50 employees: the routing rules sent it to ${l.owner} (${TEAMS[l.team].name}). ${mine ? 'It is inside your scope, so it appears in your list.' : `It is outside your scope (${r.person} reads ${grantOf(role, 'lead.read')} records only), so it is not shown to you.`}`);
  };
  const qualify = (id: string) => setLeads((x) => x.map((l) => (l.id === id ? { ...l, status: 'Qualifying' } : l)));
  const apply = () => {
    if (!owner) return;
    setLeads((x) => x.map((l) => (sel.has(l.id) ? { ...l, owner } : l)));
    setMsg(`${sel.size} lead${sel.size === 1 ? '' : 's'} reassigned to ${owner}. The whole batch is checked first: one lead outside your scope would fail all of it.`);
    setSel(new Set()); setPick(false); setOwner('');
  };
  const reset = () => { setLeads(LEADS); setCursor(undefined); setSel(new Set()); setPick(false); setMsg(''); };
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="desk">
      <TourLabel className="tour-label" />
      <div className="desk-chrome">
        <span className="desk-brand mono">Keystone</span>
        <ul className="desk-nav" key={role} aria-label="Navigation this role would see">
          {nav.map((n, i) => <li key={n} style={{ animationDelay: `${i * 35}ms` }} data-active={n === 'Leads'}>{n}</li>)}
        </ul>
      </div>
      <div className="desk-bar">
        <h4>Leads <small>{rows.length} of {leads.length} visible to {r.person}, {r.system}</small></h4>
        <div className="desk-actions">
          {can('lead.export') ? <button type="button" className="btn small" onClick={exportCsv}>Export CSV</button> : null}
          {can('lead.create') ? <button type="button" className="btn small primary" onClick={newLead}>New lead</button> : null}
          {can('lead.reassign') ? <button type="button" className="btn small" disabled={sel.size === 0} onClick={() => setPick(true)}>Reassign {sel.size || ''} selected</button> : null}
          <button type="button" className="btn small ghost" onClick={reset}>Reset</button>
        </div>
      </div>
      {pick ? (
        <div className="reassign">
          <label htmlFor="new-owner">New owner</label>
          <select id="new-owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="">Choose a teammate</option>
            {teamReps.map((n) => <option key={n}>{n}</option>)}
          </select>
          <button type="button" className="btn small primary" disabled={!owner} onClick={apply}>Save</button>
          <button type="button" className="btn small ghost" onClick={() => setPick(false)}>Cancel</button>
        </div>
      ) : null}
      <p className="desk-msg" role="status">{msg || ' '}</p>
      {rows.length === 0 ? <p className="empty">No leads in this role&apos;s scope.</p> : (
        <ul className="rows" key={role}>
          {rows.map((l, i) => (
            <li key={l.id} style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
              {can('lead.reassign') ? (
                <input type="checkbox" className="cb" aria-label={`Select ${l.company}`} checked={sel.has(l.id)} onChange={() => toggle(l.id)} />
              ) : <span className="cb-gap" />}
              <div className="co"><strong>{l.company}</strong><span className="mono">{l.territory || 'no territory'}</span></div>
              <span className="src mono">{l.source}</span>
              <span className="st" data-s={l.status}>{l.status}</span>
              <span className="ow">{l.owner}<small>{TEAMS[l.team].name}</small></span>
              <span className="act">
                {l.status === 'New' && scopeOfLead(role, 'lead.update', l) ? <button type="button" className="btn small" onClick={() => qualify(l.id)}>Start qualifying<span className="sr-only"> {l.company}</span></button> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="hid">
        <h5>Not shown to this role, and why</h5>
        {hidden.length ? <ul>{hidden.map((h) => <li key={h}>{h}</li>)}</ul> : <p>Nothing hidden at this level.</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- permission matrix explorer
const GROUPS: { id: string; label: string; test: (p: Perm) => boolean }[] = [
  { id: 'lead', label: 'Leads', test: (p) => p.key.startsWith('lead.') },
  { id: 'opportunity', label: 'Opportunities', test: (p) => p.key.startsWith('opportunity.') },
  { id: 'contact', label: 'Contacts', test: (p) => p.key.startsWith('contact.') },
  { id: 'organization', label: 'Organizations', test: (p) => p.key.startsWith('organization.') },
  { id: 'admin', label: 'Admin', test: (p) => /^(routing|pipeline|access|audit)\./.test(p.key) },
  { id: 'all', label: 'All 26', test: () => true },
];
const SCOPE_WORDS = { own: 'only records this person owns', team: "records owned by the person or anyone on the person's team", workspace: 'every record in the workspace' } as const;

export function Matrix({ role, onRole }: { role: RoleId; onRole: (r: RoleId) => void }) {
  const [group, setGroup] = useState('lead');
  const [key, setKey] = useState('lead.read');
  const perm = PERMS.find((p) => p.key === key)!;
  const list = PERMS.filter(GROUPS.find((g) => g.id === group)!.test);
  const g = grantOf(role, key);
  const isLead = key.startsWith('lead.') && perm.scoped && g !== undefined && g !== true;
  return (
    <div className="matrix">
      <TourLabel className="tour-label" />
      <div className="mx-filter" role="group" aria-label="Show permissions for">
        {GROUPS.map((x) => <button key={x.id} type="button" className="chip-btn" aria-pressed={group === x.id} onClick={() => setGroup(x.id)}>{x.label}</button>)}
      </div>
      <div className="mx-grid">
        <div className="mx-list">
          <div className="mx-head mono" aria-hidden="true">
            <span>Permission</span>
            {ROLE_ORDER.map((r) => <span key={r} data-on={r === role}>{ROLES[r].label}</span>)}
          </div>
          <ul>
            {list.map((p) => (
              <li key={p.key}>
                <button type="button" aria-pressed={key === p.key} onClick={() => setKey(p.key)}>
                  <span className="pn"><span className="mono">{p.key}</span>{p.sensitive ? <em>sensitive</em> : null}<small>{p.desc}</small></span>
                  {ROLE_ORDER.map((r) => (
                    <span key={r} className="cell" data-on={r === role} data-g={String(grantOf(r, p.key) ?? 'none')}>
                      <i className="sr-only">{ROLES[r].system}: </i>
                      <b className="cl" aria-hidden="true">{ROLES[r].label}</b>
                      {grantText(grantOf(r, p.key), p)}
                    </span>
                  ))}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-lens">
          <RoleTabs role={role} onRole={onRole} label="Lens for" />
          <h4 className="mono">{key}</h4>
          <p>{perm.desc}.</p>
          <p className="verdict" data-g={String(g ?? 'none')}>
            <strong>{ROLES[role].system}:</strong>{' '}
            {g === undefined ? 'not granted. Calls and buttons that need it are refused or hidden.' : g === true ? 'granted. A capability is all-or-nothing and is never widened by scope.' : `granted at ${g} scope: ${SCOPE_WORDS[g]}.`}
          </p>
          {isLead ? (
            <>
              <ul className="reach" aria-label={`Sample leads reached by ${key} for ${ROLES[role].system}`}>
                {LEADS.map((l) => {
                  const hit = scopeOfLead(role, key, l);
                  return (
                    <li key={l.id} data-hit={hit}>
                      <span className="mono">{hit ? 'reached' : 'outside'}</span>
                      <strong>{l.company}</strong>
                      <small>{l.owner}, {TEAMS[l.team].name}</small>
                    </li>
                  );
                })}
              </ul>
              <p className="fine">Your own records always count; team scope adds {ROLES[role].team ? `${TEAMS[ROLES[role].team!].name} team` : 'the team'} records. Applied to the nine synthetic leads of this tour.</p>
            </>
          ) : (
            <p className="fine">{perm.scoped && g !== undefined && g !== true ? 'Scoped the same way for every record of this type; the tour only has sample leads, so open a lead permission to see the reach.' : 'Workspace owners are not governed by roles and hold everything. No role here holds any delete permission.'}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- direct API call
export function ApiProbe({ role, onRole }: { role: RoleId; onRole: (r: RoleId) => void }) {
  const [pid, setPid] = useState('get');
  const [tid, setTid] = useState('l7');
  const [sent, setSent] = useState<{ role: RoleId; probe: Probe; target: Lead; res: ProbeResult; n: number } | null>(null);
  const probe = PROBES.find((p) => p.id === pid)!;
  const target = LEADS.find((l) => l.id === tid)!;
  const send = () => setSent({ role, probe, target, res: runProbe(role, probe, LEADS, target), n: (sent?.n ?? 0) + 1 });
  const path = (p: Probe, t: Lead) => p.path.replace(':id', t.id);
  return (
    <div className="probe">
      <TourLabel className="tour-label" />
      <RoleTabs role={role} onRole={onRole} label="Signed in as" />
      <div className="probe-form">
        <div className="fld">
          <label htmlFor="pr-req">Request</label>
          <select id="pr-req" value={pid} onChange={(e) => setPid(e.target.value)}>
            {PROBES.map((p) => <option key={p.id} value={p.id}>{p.method} {p.path}</option>)}
          </select>
        </div>
        <div className="fld">
          <label htmlFor="pr-lead">Target lead</label>
          <select id="pr-lead" value={tid} onChange={(e) => setTid(e.target.value)} disabled={!probe.record}>
            {LEADS.map((l) => <option key={l.id} value={l.id}>{l.company} ({l.owner})</option>)}
          </select>
        </div>
        <button type="button" className="btn primary" onClick={send}>Send the request</button>
      </div>
      <div className="wire" aria-live="polite">
        {sent === null ? (
          <p className="empty dark">No request sent yet. Pick Rep, choose the West lead Redwood Pumps, and send <span className="mono">GET /api/v1/leads/:id</span>.</p>
        ) : (
          <div key={sent.n} className="wire-in">
            <p className="req mono">
              <b>{sent.probe.method}</b> {path(sent.probe, sent.target)}
              {sent.probe.id === 'reassign' ? <span> {`{ "ids": ["${sent.target.id}"], "ownerId": "<a teammate>" }`}</span> : null}
            </p>
            <p className="as">sent with the session of {ROLES[sent.role].person} ({ROLES[sent.role].system}) and no other help, exactly as a script would.</p>
            <p className="status mono" data-ok={sent.res.status === 200}>
              <span>{sent.res.status}</span> {sent.res.status === 200 ? 'OK' : sent.res.status === 403 ? 'Forbidden' : 'Not Found'}
            </p>
            {sent.res.error ? <pre className="mono">{JSON.stringify({ error: sent.res.error }, null, 2)}</pre> : <p className="okline">{sent.res.note}.</p>}
            <h4>How the policy evaluator decided</h4>
            <ol>{sent.res.trace.map((t) => <li key={t}>{t}</li>)}</ol>
            <p className="fine">Real error bodies also carry a requestId, left out here. A record you cannot read is a 404 so its existence is not revealed; one you can read but not change is a 403.</p>
          </div>
        )}
      </div>
    </div>
  );
}
