'use client';
import { motion } from 'motion/react';
import { MODULES, MODULE_IDS, type Decision, type ModuleId, type On } from '../rack/model';

export interface Geo { w: number; h: number; units: Record<string, { top: number; h: number }> }
type Edge = { from: ModuleId; to: ModuleId };

// every dependency in the app's registry is one cable: the dependent unit plugs into its prerequisite
const EDGES: Edge[] = MODULE_IDS.flatMap((from) => MODULES[from].dependsOn.map((to) => ({ from, to })));
const ix = (m: ModuleId) => MODULE_IDS.indexOf(m);
const span = (e: Edge) => Math.abs(ix(e.from) - ix(e.to));
const LANES = [...EDGES].sort((a, b) => span(a) - span(b) || ix(a.from) - ix(b.from));
const key = (e: Edge) => `${e.from}>${e.to}`;

/** Where on a unit's right edge each cable plugs in: spread around the centre, ordered by the far end so cables fan out without twisting. */
function portOffset(unit: ModuleId, e: Edge) {
  const other = (x: Edge) => (x.from === unit ? x.to : x.from);
  const mine = EDGES.filter((x) => x.from === unit || x.to === unit).sort((a, b) => ix(other(a)) - ix(other(b)));
  return (mine.indexOf(e) - (mine.length - 1) / 2) * 11;
}

export function Cables({ geo, on, decision, hot, reduced }: { geo: Geo; on: On; decision: Decision | null; hot: ModuleId | null; reduced: boolean }) {
  const step = (geo.w - 16) / LANES.length;
  const stateOf = (e: Edge) => {
    if (decision?.kind === 'refuse' && e.from === decision.id && decision.missing.includes(e.to)) return 'blocked';
    if (decision?.kind === 'review' && decision.off.includes(e.from) && decision.off.includes(e.to)) return 'cascade';
    return on.has(e.from) && on.has(e.to) ? 'live' : 'idle';
  };
  const centre = (m: ModuleId) => geo.units[m].top + geo.units[m].h / 2;
  return (
    <svg className="cables" width={geo.w} height={geo.h} aria-hidden="true" focusable="false" data-dim={hot ? 'true' : 'false'}>
      {EDGES.map((e) => {
        const x = 8 + (LANES.indexOf(e) + 1) * step;
        const y0 = centre(e.from) + portOffset(e.from, e);
        const y1 = centre(e.to) + portOffset(e.to, e);
        const d = Math.sign(y1 - y0);
        const r = 6;
        const path = `M3 ${y0} H${x - r} Q${x} ${y0} ${x} ${y0 + d * r} V${y1 - d * r} Q${x} ${y1} ${x - r} ${y1} H3`;
        const st = stateOf(e);
        return (
          <g key={key(e)} data-state={st} data-hot={hot === e.from || hot === e.to ? 'true' : 'false'}>
            {st === 'idle' ? (
              <path className="cable" d={path} />
            ) : (
              // remounting on a state change redraws the cable: "plugging in"
              <motion.path key={st} className="cable" d={path} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.55, ease: 'easeOut' }} />
            )}
            <circle className="port" cx={3} cy={y0} r={3.5} />
            <circle className="port" cx={3} cy={y1} r={3.5} />
          </g>
        );
      })}
    </svg>
  );
}
