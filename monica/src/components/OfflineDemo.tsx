'use client';
import { useReducer, useId } from 'react';
import { TourLabel } from '@showcase/kit';

type Ver = { v: number; text: string };
type State = {
  online: boolean;
  optIn: boolean;
  draft: string;
  base: Ver;
  server: Ver & { by: string };
  queued: boolean;
  conflict: { mine: string; server: Ver } | null;
  combine: string;
  log: string[];
  pulse: number;
};
type Action =
  | { t: 'net'; online: boolean }
  | { t: 'optin'; on: boolean }
  | { t: 'edit'; text: string }
  | { t: 'save' }
  | { t: 'other' }
  | { t: 'resolve'; how: 'mine' | 'server' | 'combine' }
  | { t: 'combine'; text: string }
  | { t: 'reset' };

const SEED = 'Dinner at the noodle place with Mara.\nShe is thinking about teaching a pottery class.';
const PHONE = [
  'From my phone: she wants to start in the spring.',
  'From my phone: ask about the kiln she is borrowing.',
  'From my phone: bring the ceramics book next time.',
];
const init = (): State => ({
  online: true, optIn: false, draft: SEED,
  base: { v: 1, text: SEED }, server: { v: 1, text: SEED, by: 'you' },
  queued: false, conflict: null, combine: '', log: ['Entry loaded at version 1. Nothing is stored in this browser.'], pulse: 0,
});
const say = (s: State, m: string) => [m, ...s.log].slice(0, 6);

// The CRM's rule: an edit carries expectedVersion. Same version: accepted as version+1. Stale version: 409 version_conflict with the current copy, nothing overwritten.
function trySync(s: State, mine: string): State {
  if (s.server.v === s.base.v) {
    const server = { v: s.server.v + 1, text: mine, by: 'you' };
    return { ...s, server, base: { v: server.v, text: mine }, queued: false, pulse: s.pulse + 1, log: say(s, `Saved against version ${s.base.v}. The server copy is now version ${server.v}.`) };
  }
  return {
    ...s, queued: false,
    conflict: { mine, server: { v: s.server.v, text: s.server.text } },
    combine: [s.server.text, ...mine.split('\n').filter((l) => !s.server.text.split('\n').includes(l))].join('\n'),
    log: say(s, `Refused (409 version_conflict): your text started from version ${s.base.v}, the server has version ${s.server.v}. Nothing was overwritten.`),
  };
}

function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'net': {
      const moved = { ...s, online: a.online, log: say(s, a.online ? 'Back online.' : 'Offline. Nothing can reach the server.') };
      return a.online && s.queued && !s.conflict ? trySync({ ...moved, log: say(moved, 'Reconnected: syncing the saved draft by itself.') }, s.draft) : moved;
    }
    case 'optin':
      return { ...s, optIn: a.on, queued: a.on ? s.queued : false, log: say(s, a.on ? 'Draft on this device: on (opt-in).' : 'Draft on this device: off. Nothing is kept in the browser.') };
    case 'edit':
      return s.conflict ? s : { ...s, draft: a.text, queued: false };
    case 'save':
      if (s.conflict || !s.draft.trim()) return s;
      if (s.online) return trySync(s, s.draft);
      return s.optIn ? { ...s, queued: true, log: say(s, 'Saved on this device only. It will sync when you reconnect.') } : s;
    case 'other': {
      if (s.conflict) return s;
      const line = PHONE[(s.server.v - 1) % PHONE.length];
      const server = { v: s.server.v + 1, text: `${s.server.text}\n${line}`, by: 'another device' };
      return { ...s, server, log: say(s, `Another device saved version ${server.v}.`) };
    }
    case 'resolve': {
      if (!s.conflict) return s;
      const text = a.how === 'mine' ? s.conflict.mine : a.how === 'server' ? s.conflict.server.text : s.combine;
      const server = { v: s.server.v + 1, text, by: 'you' };
      const how = a.how === 'mine' ? 'your version' : a.how === 'server' ? "the server's version" : 'the combined text';
      return { ...s, conflict: null, draft: text, server, base: { v: server.v, text }, queued: false, pulse: s.pulse + 1, log: say(s, `You kept ${how}. Saved against version ${s.server.v}, now version ${server.v}.`) };
    }
    case 'combine':
      return { ...s, combine: a.text };
    case 'reset':
      return init();
  }
}

export function OfflineDemo() {
  const [s, d] = useReducer(reduce, undefined, init);
  const id = useId();
  const dirty = s.draft !== s.base.text;
  const status = s.conflict
    ? { kind: 'conflict', label: 'Conflict: choose a version' }
    : !dirty
      ? { kind: 'synced', label: `Synced, based on version ${s.base.v}` }
      : s.queued
        ? { kind: 'local', label: 'Local only: saved on this device, waiting to sync' }
        : s.optIn
          ? { kind: 'local', label: 'Local only: draft on this device, not on the server' }
          : { kind: 'unsaved', label: 'Unsaved: only in this tab' };
  const canSave = !s.conflict && s.draft.trim() !== '' && (s.online || s.optIn) && dirty && !s.queued;
  const saveWhy = s.conflict ? 'Resolve the conflict first.' : !s.draft.trim() ? 'Write something first.' : !dirty ? 'Nothing new to save.' : s.queued ? 'Waiting for a connection.' : !s.online && !s.optIn ? 'Offline: tick the draft box to keep text on this device.' : '';

  return (
    <div className="k-offline">
      <TourLabel className="k-tour">
        Product tour: illustrative. This is a small in-page model of the app&apos;s offline draft and version rules on synthetic text. It is not connected to the application, and it keeps everything in memory on this page only, never in your browser storage.
      </TourLabel>

      <div className="k-off-grid">
        <section className="k-paper k-tape k-editor" aria-labelledby={`${id}-h`}>
          <h3 id={`${id}-h`} className="k-h3">Journal entry: Dinner with Mara</h3>
          <div className="k-controls">
            <label className="k-check">
              <input type="checkbox" checked={s.optIn} onChange={(e) => d({ t: 'optin', on: e.target.checked })} />
              <span>Keep a draft on this device <em>(opt-in, works offline)</em></span>
            </label>
            <button type="button" role="switch" aria-checked={!s.online} className="k-switch" onClick={() => d({ t: 'net', online: !s.online })}>
              <span className="k-switch-track" aria-hidden="true"><span className="k-switch-knob" /></span>
              <span>{s.online ? 'Online' : 'Offline'} <em>(switch to {s.online ? 'go offline' : 'reconnect'})</em></span>
            </button>
          </div>
          <label htmlFor={`${id}-t`} className="k-label">Entry</label>
          <textarea
            id={`${id}-t`}
            className="k-ruled-area"
            rows={6}
            value={s.draft}
            readOnly={!!s.conflict}
            onChange={(e) => d({ t: 'edit', text: e.target.value })}
            aria-describedby={`${id}-st`}
          />
          <p id={`${id}-st`} className={`k-status is-${status.kind}`} role="status">
            <span className="k-dot" aria-hidden="true" />{status.label}
          </p>
          <div className="k-row">
            <button type="button" className="k-btn k-btn-primary" disabled={!canSave} onClick={() => d({ t: 'save' })}>Save entry</button>
            <button type="button" className="k-btn" disabled={!!s.conflict} onClick={() => d({ t: 'other' })}>Edit it from another device</button>
            <button type="button" className="k-btn k-btn-quiet" onClick={() => d({ t: 'reset' })}>Reset demo</button>
          </div>
          {!canSave && saveWhy ? <p className="k-hint">Save is off: {saveWhy}</p> : null}
        </section>

        <aside className="k-where-live" aria-label="Where the text lives">
          <div className={`k-vessels${s.online ? '' : ' is-offline'}`}>
            <div className="k-vessel k-paper">
              <p className="k-kicker">This device</p>
              <p className="k-vessel-big">{s.optIn ? (s.queued ? 'Draft saved, queued' : dirty ? 'Draft kept' : 'No unsynced draft') : 'Nothing stored'}</p>
              <p className="k-small">{s.optIn ? 'In the real app: this browser’s IndexedDB, not encrypted by the app.' : 'Opt-in is off, so the browser keeps nothing.'}</p>
            </div>
            <div className={`k-wire${s.online ? '' : ' is-cut'}`} aria-hidden="true">
              <span className="k-wire-line" />
              {s.online ? <span className="k-wire-dot" key={s.pulse} data-go={s.pulse > 0 ? 'true' : 'false'} /> : <span className="k-wire-cut">offline</span>}
            </div>
            <div className="k-vessel k-paper">
              <p className="k-kicker">The server</p>
              <p className="k-vessel-big">Version {s.server.v}</p>
              <p className="k-small">Last saved by {s.server.by}.</p>
              <pre className="k-pre" aria-label="Server copy of the entry">{s.server.text}</pre>
            </div>
          </div>
          <div className="k-log" aria-live="polite" aria-label="What just happened">
            <p className="k-kicker">What just happened</p>
            <ol>{s.log.map((l, n) => <li key={`${n}-${l}`}>{l}</li>)}</ol>
          </div>
        </aside>
      </div>

      {s.conflict ? (
        <section className="k-conflict k-paper" aria-labelledby={`${id}-c`}>
          <h3 id={`${id}-c`} className="k-h3">Your edit and the server&apos;s disagree</h3>
          <p>The save was refused instead of overwriting the other device&apos;s text. Both versions are below. You decide, and the result is saved against version {s.conflict.server.v}.</p>
          <div className="k-three">
            <div className="k-ver is-mine">
              <p className="k-kicker">Your version (started from version {s.base.v})</p>
              <pre className="k-pre">{s.conflict.mine}</pre>
              <button type="button" className="k-btn" onClick={() => d({ t: 'resolve', how: 'mine' })}>Keep mine</button>
            </div>
            <div className="k-ver is-theirs">
              <p className="k-kicker">The server&apos;s version {s.conflict.server.v}</p>
              <pre className="k-pre">{s.conflict.server.text}</pre>
              <button type="button" className="k-btn" onClick={() => d({ t: 'resolve', how: 'server' })}>Keep the server&apos;s</button>
            </div>
            <div className="k-ver is-mix">
              <label className="k-kicker" htmlFor={`${id}-m`}>Combine (editable)</label>
              <textarea id={`${id}-m`} className="k-ruled-area is-small" rows={5} value={s.combine} onChange={(e) => d({ t: 'combine', text: e.target.value })} />
              <button type="button" className="k-btn k-btn-primary" disabled={!s.combine.trim()} onClick={() => d({ t: 'resolve', how: 'combine' })}>Save combined</button>
            </div>
          </div>
        </section>
      ) : null}

      <p className="k-try"><strong>Try it:</strong> tick the draft box, switch to Offline, add a line and press Save entry, press &ldquo;Edit it from another device&rdquo;, then switch back online.</p>
      <p className="k-boundary"><strong>The privacy boundary, as the CRM states it:</strong> the app is not end-to-end encrypted. An offline draft in the browser is readable by anyone with the browser profile. It is off by default and purged on sign-out.</p>
    </div>
  );
}
