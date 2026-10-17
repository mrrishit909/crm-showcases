'use client';
import { useState } from 'react';

interface Node { id: string; x: number; y: number; w: number; h: number; title: string; sub: string; accent?: boolean }
interface Edge { id: string; d: string; steps: number[]; label: string; lx: number; ly: number; anchor?: 'start' | 'end' }
interface Layout { vb: string; nodes: Node[]; edges: Edge[] }

const WIDE: Layout = {
  vb: '0 0 900 400',
  nodes: [
    { id: 'br', x: 20, y: 130, w: 180, h: 140, title: 'Two browsers', sub: 'Olivia and Mateo' },
    { id: 'web', x: 360, y: 20, w: 200, h: 110, title: 'Web app', sub: 'Next.js 16, REST /api/v1' },
    { id: 'wk', x: 360, y: 270, w: 200, h: 110, title: 'Realtime worker', sub: 'ws + Yjs, one process', accent: true },
    { id: 'pg', x: 730, y: 140, w: 150, h: 120, title: 'PostgreSQL 16', sub: 'Prisma 7' },
  ],
  edges: [
    { id: 'rest', d: 'M200 170 H280 V75 H360', steps: [1, 4], label: 'REST + ticket', lx: 272, ly: 120, anchor: 'end' },
    { id: 'ws', d: 'M200 230 H280 V325 H360', steps: [2, 3, 4], label: 'WebSocket', lx: 272, ly: 292, anchor: 'end' },
    { id: 'commit', d: 'M560 75 H645 V180 H730', steps: [3], label: 'commit + pg_notify', lx: 570, ly: 58 },
    { id: 'listen', d: 'M560 325 H645 V220 H730', steps: [2, 3], label: 'LISTEN, persist, re-read', lx: 570, ly: 352 },
  ],
};
const TALL: Layout = {
  vb: '0 0 360 500',
  nodes: [
    { id: 'br', x: 40, y: 10, w: 280, h: 76, title: 'Two browsers', sub: 'Olivia and Mateo' },
    { id: 'web', x: 10, y: 190, w: 160, h: 90, title: 'Web app', sub: 'Next.js + REST' },
    { id: 'wk', x: 190, y: 190, w: 160, h: 90, title: 'Realtime worker', sub: 'ws + Yjs', accent: true },
    { id: 'pg', x: 80, y: 410, w: 200, h: 80, title: 'PostgreSQL 16', sub: 'Prisma 7' },
  ],
  edges: [
    { id: 'rest', d: 'M90 86 V190', steps: [1, 4], label: 'REST + ticket', lx: 100, ly: 142 },
    { id: 'ws', d: 'M270 86 V190', steps: [2, 3, 4], label: 'WebSocket', lx: 280, ly: 142 },
    { id: 'commit', d: 'M90 280 V345 H140 V410', steps: [3], label: 'pg_notify', lx: 100, ly: 318 },
    { id: 'listen', d: 'M270 280 V345 H220 V410', steps: [2, 3], label: 'LISTEN', lx: 260, ly: 318, anchor: 'end' },
  ],
};

const STEPS = [
  { n: 1, title: 'Ask for a ticket', body: 'A signed-in browser asks the web app for a 60-second, single-use, HMAC-signed ticket. Only a session can mint one.' },
  { n: 2, title: 'Open the socket', body: 'The worker checks signature, expiry, single use and the Origin header, then re-reads the membership from PostgreSQL. It re-checks every 10 seconds, so a revoked member is disconnected within seconds.' },
  { n: 3, title: 'Persist, then broadcast', body: 'A task change is committed by the REST API, which issues pg_notify inside the same transaction, so a rolled-back change is never announced. A document update is stored first and only then sent to the others.' },
  { n: 4, title: 'Restart and resync', body: 'On a restart clients get close code 1012, reconnect with backoff and a fresh ticket, and send what the server is missing while receiving what they are missing. Unsent chat is resent with the same id and stored once.' },
];

function Diagram({ layout, step, cls }: { layout: Layout; step: number; cls: string }) {
  return (
    <svg className={`arch ${cls}`} viewBox={layout.vb} role="img" aria-label="Diagram: two browsers talk to the web app over REST and to one realtime worker over a WebSocket; both the web app and the worker use PostgreSQL.">
      {layout.edges.map((e) => {
        const on = e.steps.includes(step);
        return (
          <g key={`${e.id}-${on ? step : 0}`}>
            <path d={e.d} className={`edge${on ? ' on' : ''}`} fill="none" />
            <text x={e.lx} y={e.ly} className={`edge-label${on ? ' on' : ''}`} textAnchor={e.anchor ?? 'start'}>{e.label}</text>
          </g>
        );
      })}
      {layout.nodes.map((n) => (
        <g key={n.id} className={`node${n.accent ? ' node-accent' : ''}`}>
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="10" />
          <text x={n.x + n.w / 2} y={n.y + n.h / 2 - 4} textAnchor="middle" className="node-title">{n.title}</text>
          <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 18} textAnchor="middle" className="node-sub">{n.sub}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Architecture() {
  const [step, setStep] = useState(3);
  return (
    <div className="arch-wrap">
      <div className="arch-figure">
        <Diagram layout={WIDE} step={step} cls="arch-wide" />
        <Diagram layout={TALL} step={step} cls="arch-tall" />
      </div>
      <ol className="steps" aria-label="How a connection works">
        {STEPS.map((s) => (
          <li key={s.n}>
            <button type="button" className="step" aria-pressed={step === s.n} onClick={() => setStep(s.n)}>
              <span className="mono-label">Step {s.n}</span>
              <strong>{s.title}</strong>
              <span className="step-body">{s.body}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
