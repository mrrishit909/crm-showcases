'use client';
import { useState } from 'react';

type Phase = 'none' | 'active' | 'revoked';
type Line = { id: number; tone: 'req' | 'ok' | 'bad' | 'hook' | 'note'; text: string };

// Illustrative key. It is not a credential and nothing is sent anywhere.
const DEMO_KEY = 'kst_demo_7f3a9c21e0b4';

const STEPS = [
  { title: 'Create a key', body: 'Scoped, shown once, stored as a SHA-256 hash.' },
  { title: 'Call the API', body: 'Create a company with the Bearer key.' },
  { title: 'Revoke it', body: 'Revocation is immediate.' },
  { title: 'Call again', body: 'The same key now gets 401.' },
];

export default function KeyLifecycle() {
  const [phase, setPhase] = useState<Phase>('none');
  const [shown, setShown] = useState(false); // plaintext visible (only until the first use)
  const [sent, setSent] = useState(0);
  const [retried, setRetried] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const add = (...ls: Omit<Line, 'id'>[]) => setLines((all) => [...all, ...ls.map((l, i) => ({ ...l, id: all.length + i }))]);

  const create = () => {
    setPhase('active'); setShown(true);
    add({ tone: 'note', text: 'Key created. The full value is displayed this once; only its hash is stored.' });
  };
  const send = () => {
    setShown(false);
    setSent((n) => n + 1);
    add(
      { tone: 'req', text: 'POST /api/v1/companies  {"name":"Acme","domain":"acme.example"}  Authorization: Bearer kst_demo_7f3a…' },
      { tone: 'ok', text: 'Company created.' },
      { tone: 'hook', text: 'Webhook company.created: one signed delivery queued from the outbox, attempt 1 logged.' },
    );
  };
  const revoke = () => {
    setPhase('revoked'); setShown(false);
    add({ tone: 'note', text: 'Key revoked.' });
  };
  const again = () => {
    setRetried((n) => n + 1);
    add(
      { tone: 'req', text: 'POST /api/v1/companies  Authorization: Bearer kst_demo_7f3a…' },
      { tone: 'bad', text: 'HTTP 401. Access stopped. No company was created, so no webhook was queued.' },
    );
  };
  const reset = () => { setPhase('none'); setShown(false); setSent(0); setRetried(0); setLines([]); };

  const step = phase === 'none' ? 0 : phase === 'active' ? (sent ? 2 : 1) : retried ? 4 : 3;
  const act = [
    { run: create, on: step === 0, label: 'Create key' },
    { run: send, on: phase === 'active', label: sent ? 'Send again' : 'Send request' },
    { run: revoke, on: phase === 'active' && sent > 0, label: 'Revoke key' },
    { run: again, on: phase === 'revoked', label: retried ? 'Send again' : 'Send request' },
  ];

  return (
    <div className="kl">
      <ol className="kl-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} data-state={i < step ? 'done' : i === step ? 'now' : 'todo'} aria-current={i === step ? 'step' : undefined}>
            <span className="kl-n">{i + 1}</span>
            <h4>{s.title}</h4>
            <p>{s.body}</p>
            <button type="button" className={i === step ? 'btn btn-solid' : 'btn'} onClick={act[i].run} disabled={!act[i].on}>
              {act[i].label}
            </button>
          </li>
        ))}
      </ol>

      <div className="kl-wire">
        <div className="kl-key" data-phase={phase}>
          <p className="mono-label">API key</p>
          {phase === 'none' ? <p className="kl-val">No key yet.</p> : null}
          {phase === 'active' ? (
            <p className="kl-val" aria-live="polite">
              {shown ? <code>{DEMO_KEY}</code> : <span>Hidden. Shown once; the server keeps only a SHA-256 hash.</span>}
              <span className="kl-badge" data-tone="ok">active</span>
            </p>
          ) : null}
          {phase === 'revoked' ? (
            <p className="kl-val">
              <span>Revoked.</span>
              <span className="kl-badge" data-tone="bad">revoked</span>
            </p>
          ) : null}
        </div>
        <div role="log" aria-label="Request log (demo)" className="kl-log">
          <ul>
            {lines.length === 0 ? <li data-tone="note">Nothing sent yet. Step 1 creates a demo key.</li> : null}
            {lines.map((l) => <li key={l.id} data-tone={l.tone}>{l.text}</li>)}
          </ul>
        </div>
        <button type="button" className="btn btn-sm btn-ghost kl-reset" onClick={reset} disabled={phase === 'none'}>Reset the demo</button>
      </div>
    </div>
  );
}
