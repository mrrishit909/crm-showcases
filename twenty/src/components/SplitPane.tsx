'use client';
import { useRef, useState } from 'react';

const STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'] as const;
type Stage = (typeof STAGES)[number];
type Deal = { id: string; name: string; company: string; stage: Stage; log: string[] };

// Synthetic records (the same fictional names as the screenshots). Amounts are left out on purpose.
const SEED: Deal[] = [
  { id: 'd1', name: 'Quill Foods: Pilot', company: 'Quill Foods', stage: 'Negotiation', log: [] },
  { id: 'd2', name: 'Northwind Systems: Annual renewal', company: 'Northwind Systems', stage: 'Lead', log: [] },
  { id: 'd3', name: 'Finch Labs: Onboarding package', company: 'Finch Labs', stage: 'Lead', log: [] },
  { id: 'd4', name: 'Tidal Energy: Onboarding package', company: 'Tidal Energy', stage: 'Qualified', log: [] },
  { id: 'd5', name: 'Ember Health: Platform rollout', company: 'Ember Health', stage: 'Proposal', log: [] },
];

export default function SplitPane() {
  const [deals, setDeals] = useState<Deal[]>(SEED);
  const [mode, setMode] = useState<'table' | 'split'>('table');
  const [sel, setSel] = useState('d1');
  const [said, setSaid] = useState('');
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const cur = deals.find((d) => d.id === sel) ?? deals[0];

  const move = (dir: 1 | -1) => {
    const i = STAGES.indexOf(cur.stage);
    const next = STAGES[i + dir];
    if (!next) return;
    setDeals((all) => all.map((d) => (d.id === cur.id ? { ...d, stage: next, log: [`Moved from ${cur.stage} to ${next}`, ...d.log] } : d)));
    setSaid(`${cur.name} moved from ${cur.stage} to ${next}`);
  };
  const go = (id: string) => {
    setSel(id);
    rows.current[id]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const i = deals.findIndex((d) => d.id === cur.id);
    if (e.key === 'j' || e.key === 'J') { e.preventDefault(); go(deals[Math.min(i + 1, deals.length - 1)].id); }
    else if (e.key === 'k' || e.key === 'K') { e.preventDefault(); go(deals[Math.max(i - 1, 0)].id); }
    else if (e.key === ']') { e.preventDefault(); move(1); }
    else if (e.key === '[') { e.preventDefault(); move(-1); }
  };
  const reset = () => { setDeals(SEED); setMode('table'); setSel('d1'); setSaid('Reset to the starting data'); };
  const si = STAGES.indexOf(cur.stage);
  const dirty = deals.some((d) => d.log.length) || mode !== 'table' || sel !== 'd1';

  return (
    // Key events bubble up from the focusable row buttons and toolbar; the wrapper itself is not a control.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="sp" onKeyDown={onKey}>
      <div className="sp-bar">
        <div role="group" aria-label="Layout" className="seg">
          <button type="button" aria-pressed={mode === 'table'} onClick={() => setMode('table')}>Table</button>
          <button type="button" aria-pressed={mode === 'split'} onClick={() => setMode('split')}>Split pane</button>
        </div>
        <div className="sp-stage-btns" role="group" aria-label={`Selected deal: ${cur.name}`}>
          <button type="button" className="btn btn-sm" onClick={() => move(-1)} disabled={si === 0}>
            <kbd>[</kbd> Back a stage
          </button>
          <button type="button" className="btn btn-sm" onClick={() => move(1)} disabled={si === STAGES.length - 1}>
            Forward a stage <kbd>]</kbd>
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={reset} disabled={!dirty}>Reset table</button>
        </div>
      </div>

      <div className="sp-grid" data-mode={mode}>
        <table className="sp-table">
          <caption className="sr-only">Five synthetic deals. Select a deal name, then use J and K to change rows and the bracket keys to change stage.</caption>
          <thead>
            <tr><th scope="col">Deal</th><th scope="col">Stage</th><th scope="col" className="sp-co">Company</th></tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id} data-sel={d.id === cur.id}>
                <th scope="row">
                  <button
                    type="button"
                    ref={(el) => { rows.current[d.id] = el; }}
                    aria-current={d.id === cur.id ? 'true' : undefined}
                    onClick={() => { setSel(d.id); setMode('split'); }}
                  >
                    {d.name}
                  </button>
                </th>
                <td><span className="chip" data-stage={d.stage}>{d.stage}</span></td>
                <td className="sp-co">{d.company}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {mode === 'split' ? (
          <aside className="sp-pane" aria-label={`Detail: ${cur.name}`}>
            <h4 className="sp-title">{cur.name}</h4>
            <p className="sp-sub">{cur.company}</p>
            <ol className="sp-rail" aria-label="Stage">
              {STAGES.map((s, i) => (
                <li key={s} data-done={i < si} data-now={i === si} aria-current={i === si ? 'step' : undefined}>{s}</li>
              ))}
            </ol>
            <p className="mono-label">Timeline</p>
            <ul className="sp-log">
              {cur.log.map((l, i) => <li key={`${l}-${cur.log.length - i}`} data-new={i === 0}>{l}<span> · Stage change</span></li>)}
              <li>Record created<span> · synthetic</span></li>
            </ul>
          </aside>
        ) : null}
      </div>
      <p className="sp-hint"><kbd>J</kbd> <kbd>K</kbd> next or previous row · <kbd>[</kbd> <kbd>]</kbd> move stage · click a name to open it in the pane</p>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </div>
  );
}
