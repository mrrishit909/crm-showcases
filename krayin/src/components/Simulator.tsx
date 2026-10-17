'use client';
import { useEffect, useRef, useState } from 'react';
import { TourLabel, usePrefersReducedMotion } from '@showcase/kit';
import {
  BASE_RULES, SOURCES, TEAMS, TEAM_ORDER, TERRITORIES, WHAT_IF_RULE, decide, describeRule, nextRep,
  type Cursors, type Decision, type Facts, type Source, type StepState,
} from '../lib/model';

interface Row { n: number; facts: string; text: string; kind: Decision['kind'] }
const PRESETS: { label: string; territory: string; emp: string; source: Source }[] = [
  { label: 'NY, 50 employees', territory: 'NY', emp: '50', source: 'WEB' },
  { label: 'NY, 5,000 employees', territory: 'NY', emp: '5000', source: 'WEB' },
  { label: 'CA, 120 employees', territory: 'CA', emp: '120', source: 'REFERRAL' },
  { label: 'TX, no rule fits', territory: 'TX', emp: '40', source: 'OUTBOUND' },
];
const STATE_TEXT: Record<StepState, string> = { win: 'Wins', nomatch: 'No match', skipped: 'Skipped', off: 'Turned off', notreached: 'Not reached' };
const repLabel = (rep: string) => rep.split(' ')[0];

function Conn({ sig }: { sig: string }) {
  return (
    <svg key={sig} className="conn" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="conn-line" d="M4 20H33" pathLength={1} />
      <path className="conn-head" d="M28 14l7 6-7 6" />
    </svg>
  );
}

export function Simulator() {
  const reduced = usePrefersReducedMotion();
  const [territory, setTerritory] = useState('NY');
  const [emp, setEmp] = useState('50');
  const [source, setSource] = useState<Source>('WEB');
  const [rules, setRules] = useState(BASE_RULES);
  const [paused, setPaused] = useState<Set<string>>(new Set());
  const [cursors, setCursors] = useState<Cursors>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [log, setLog] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const facts: Facts = { territory, employees: emp.trim() === '' || Number.isNaN(Number(emp)) ? null : Number(emp), source };
  const live = decide(rules, paused, cursors, facts);
  const factsText = `${territory || 'no territory'}, ${facts.employees ?? 'no size'} employees, ${source}`;
  const sig = `${live.rule?.id ?? live.kind}|${live.rep}|${log.length}|${factsText}`;
  const total = log.length;
  const maxCount = Math.max(1, ...Object.values(counts));

  function submit(times: number) {
    let cur = cursors;
    const plan = Array.from({ length: times }, (_, i) => {
      const d = decide(rules, paused, cur, facts);
      if (d.team && d.rep) cur = { ...cur, [d.team]: d.rep };
      return { d, cur, n: total + i + 1 };
    });
    const apply = (p: (typeof plan)[number]) => {
      setCursors(p.cur);
      if (p.d.rep) setCounts((c) => ({ ...c, [p.d.rep!]: (c[p.d.rep!] ?? 0) + 1 }));
      const text = p.d.rep ? `${p.d.rep} (${TEAMS[p.d.team!].name}), ${p.d.rule ? `rule "${p.d.rule.name}"` : 'fallback'}` : 'unassigned queue';
      setLog((l) => [{ n: p.n, facts: factsText, text, kind: p.d.kind }, ...l].slice(0, 12));
    };
    if (reduced || times === 1) return plan.forEach(apply);
    setBusy(true);
    plan.forEach((p, i) => timers.current.push(window.setTimeout(() => { apply(p); if (i === plan.length - 1) setBusy(false); }, i * 140)));
  }
  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setBusy(false); setCursors({}); setCounts({}); setLog([]); setPaused(new Set()); setRules(BASE_RULES);
    setTerritory('NY'); setEmp('50'); setSource('WEB');
  }
  const toggleRule = (id: string) => setRules((rs) => rs.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  const hasWhatIf = rules.some((r) => r.whatIf);
  const toggleWhatIf = () => setRules((rs) => (hasWhatIf ? rs.filter((r) => !r.whatIf) : [...rs, WHAT_IF_RULE]));
  const togglePause = (rep: string) => setPaused((p) => { const n = new Set(p); if (n.has(rep)) n.delete(rep); else n.add(rep); return n; });

  return (
    <div className="sim">
      <TourLabel className="tour-label" />
      <fieldset className="sim-body" disabled={busy}>
        <legend className="sr-only">Routing simulator</legend>
        <div className="sim-inputs">
          <div className="fld">
            <label htmlFor="sim-terr">Territory</label>
            <select id="sim-terr" value={territory} onChange={(e) => setTerritory(e.target.value)}>
              <option value="">(none)</option>
              {TERRITORIES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="sim-emp">Employees</label>
            <input id="sim-emp" type="number" inputMode="numeric" min={0} max={10000000} value={emp} onChange={(e) => setEmp(e.target.value)} />
          </div>
          <div className="fld">
            <label htmlFor="sim-src">Source</label>
            <select id="sim-src" value={source} onChange={(e) => setSource(e.target.value as Source)}>
              {SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="presets" role="group" aria-label="Example leads">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className="chip-btn" onClick={() => { setTerritory(p.territory); setEmp(p.emp); setSource(p.source); }}>{p.label}</button>
            ))}
          </div>
        </div>

        <div className="trail" aria-label="Decision trail (dry run preview)">
          <div className="node"><span className="k">Lead</span><span className="v">{territory || 'no territory'} / {facts.employees ?? 'no size'} / {source}</span></div>
          <Conn sig={`a${sig}`} />
          <div className={`node ${live.kind === 'FALLBACK' ? 'warn' : ''}`}><span className="k">Rule</span><span className="v">{live.rule ? `${live.rule.priority} ${live.rule.name}` : live.kind === 'FALLBACK' ? 'None, fallback' : 'None'}</span></div>
          <Conn sig={`b${sig}`} />
          <div className="node"><span className="k">Team</span><span className="v">{live.team ? TEAMS[live.team].name : 'Unassigned queue'}</span></div>
          <Conn sig={`c${sig}`} />
          <div className={`node final ${live.rep ? '' : 'warn'}`}><span className="k">Next rep</span><span className="v">{live.rep ?? 'Nobody eligible'}</span></div>
        </div>
        <p className="reason"><span className="mono">Dry run, nothing is assigned.</span> {live.reason}</p>

        <div className="sim-cols">
          <div>
            <h4 className="mini">Rules, lowest priority number first</h4>
            <ol className="ladder">
              {live.steps.map((s) => (
                <li key={s.rule.id} data-state={s.state}>
                  <span className="pri mono">{s.rule.priority}</span>
                  <div className="rb">
                    <strong>{s.rule.name}</strong>{s.rule.whatIf ? <span className="tag">what-if rule</span> : null}
                    <span className="cond mono">{describeRule(s.rule)} to {TEAMS[s.rule.team].name}</span>
                    <span className="why">{s.note}</span>
                  </div>
                  <span className="state">{STATE_TEXT[s.state]}</span>
                  <button type="button" className="chip-btn" aria-pressed={s.rule.enabled} onClick={() => toggleRule(s.rule.id)}>{s.rule.enabled ? 'Turn off' : 'Turn on'}<span className="sr-only"> {s.rule.name}</span></button>
                </li>
              ))}
              <li data-state={live.kind === 'FALLBACK' ? 'win' : live.kind === 'ROUTED' ? 'notreached' : 'skipped'}>
                <span className="pri mono">end</span>
                <div className="rb"><strong>Fallback team: East</strong><span className="why">Used when no rule with an eligible rep matches</span></div>
                <span className="state">{live.kind === 'FALLBACK' ? 'Wins' : live.kind === 'ROUTED' ? 'Not reached' : 'No eligible rep'}</span>
              </li>
            </ol>
            <label className="check"><input type="checkbox" className="cb" checked={hasWhatIf} onChange={toggleWhatIf} /> Add a what-if source rule (priority 15: source PARTNER to Enterprise). The seeded data has no source rule; the rule editor supports one.</label>
          </div>

          <div>
            <h4 className="mini">Teams and reps (pause a rep to make them ineligible)</h4>
            <div className="teams">
              {TEAM_ORDER.map((t) => (
                <div key={t} className="team" data-hit={live.team === t}>
                  <h5>{TEAMS[t].name}</h5>
                  <ul>
                    {TEAMS[t].reps.map((rep) => {
                      const isPaused = paused.has(rep);
                      const next = !isPaused && nextRep(t, paused, cursors) === rep;
                      return (
                        <li key={rep}>
                          <span className="rep">{rep}{next ? <span className="tag ok">next up</span> : null}{isPaused ? <span className="tag">paused</span> : null}</span>
                          <span className="bar" aria-hidden="true"><i style={{ width: `${((counts[rep] ?? 0) / maxCount) * 100}%` }} /></span>
                          <span className="num mono" aria-label={`${counts[rep] ?? 0} leads assigned in this session`}>{counts[rep] ?? 0}</span>
                          <button type="button" className="chip-btn" aria-pressed={isPaused} onClick={() => togglePause(rep)}>{isPaused ? 'Resume' : 'Pause'}<span className="sr-only"> {repLabel(rep)}</span></button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </fieldset>

      <div className="sim-body">
        <div className="sim-actions">
          <button type="button" className="btn primary" disabled={busy} onClick={() => submit(1)}>Submit this lead</button>
          <button type="button" className="btn" disabled={busy} onClick={() => submit(9)}>Submit 9 at once</button>
          <button type="button" className="btn ghost" onClick={reset}>Reset the desk</button>
          <span className="busy mono" aria-hidden={!busy}>{busy ? 'routing a queue of 9…' : ''}</span>
        </div>
      </div>

      <div className="log" aria-live="polite">
        <h4 className="mini">Assignment log (this session)</h4>
        {log.length === 0 ? (
          <p className="empty">Nothing submitted yet. Submit a lead to move a round-robin cursor and see the decision recorded.</p>
        ) : (
          <ol>
            {log.map((r) => (
              <li key={r.n}><span className="mono">#{r.n}</span> {r.facts} <span aria-hidden="true">→</span> <strong>{r.text}</strong></li>
            ))}
          </ol>
        )}
        <p className="fine">In the application, every candidate team row is locked in id order inside each lead&apos;s transaction, so truly concurrent submissions are serialized and the split stays exact (its recorded live check: 9 leads over two reps came out 5 and 4). This page models that as a queue in your browser; there is no server.</p>
      </div>
    </div>
  );
}
