'use client';
import { useEffect, useReducer, useState, type FormEvent } from 'react';
import { TourLabel } from '@showcase/kit';
import { integrate, seedReplica, textOf, typeChar, type Author, type Ch, type Replica } from './crdt';

type Side = Author;
interface State {
  rep: Record<Side, Replica>;
  anchor: Record<Side, string | null>;
  outbox: Record<Side, Ch[]>;
  online: boolean;
  queue: { who: Side; ch: string }[];
}
const NAME: Record<Side, string> = { O: 'Olivia', M: 'Mateo' };
const COLOR: Record<string, string> = { S: 'var(--ink)', O: 'var(--accent)', M: 'var(--accent-2)' };

const initial = (): State => {
  const base = seedReplica();
  return { rep: { O: base, M: base }, anchor: { O: null, M: base.chars[base.chars.length - 1].id }, outbox: { O: [], M: [] }, online: true, queue: [] };
};

type Action = { type: 'type'; who: Side; text: string } | { type: 'script' } | { type: 'tick' } | { type: 'flush' } | { type: 'online'; on: boolean } | { type: 'reset' };

function typeText(s: State, who: Side, text: string): State {
  let { rep, anchor, outbox } = s;
  for (const ch of text) {
    const { next, op } = typeChar(rep[who], anchor[who], ch, who);
    rep = { ...rep, [who]: next };
    anchor = { ...anchor, [who]: op.id };
    outbox = { ...outbox, [who]: [...outbox[who], op] };
  }
  return { ...s, rep, anchor, outbox };
}

function reduce(s: State, a: Action): State {
  switch (a.type) {
    case 'type':
      return typeText(s, a.who, a.text);
    case 'script': {
      // two people type at once: Olivia at the start, Mateo at the end, one character each in turn
      const o = [...'AAA: '].map((ch) => ({ who: 'O' as Side, ch }));
      const m = [...' BBB'].map((ch) => ({ who: 'M' as Side, ch }));
      const queue: State['queue'] = [];
      for (let i = 0; i < Math.max(o.length, m.length); i++) { if (o[i]) queue.push(o[i]); if (m[i]) queue.push(m[i]); }
      return { ...s, queue: [...s.queue, ...queue] };
    }
    case 'tick': {
      const [head, ...rest] = s.queue;
      return head ? { ...typeText(s, head.who, head.ch), queue: rest } : s;
    }
    case 'flush': {
      if (!s.online) return s;
      let { O, M } = s.rep;
      for (const op of s.outbox.O) M = integrate(M, op);
      for (const op of s.outbox.M) O = integrate(O, op);
      return { ...s, rep: { O, M }, outbox: { O: [], M: [] } };
    }
    case 'online':
      return { ...s, online: a.on };
    case 'reset':
      return initial();
  }
}

function Pane({ side, s, onType }: { side: Side; s: State; onType: (text: string) => void }) {
  const [draft, setDraft] = useState('');
  const r = s.rep[side];
  const pending = s.outbox[side].length;
  const submit = (e: FormEvent) => { e.preventDefault(); if (draft) onType(draft); setDraft(''); };
  const caretAfter = s.anchor[side];
  return (
    <section className="pane" aria-label={`${NAME[side]}'s screen`}>
      <header className="pane-head">
        <strong>{NAME[side]}&apos;s copy</strong>
        <span className="pane-badges">
          {pending > 0 ? <span className="badge badge-wait">{pending} unsent</span> : null}
          <span className={`badge ${s.online ? 'badge-live' : 'badge-wait'}`}>{s.online ? 'Live' : 'Reconnecting'}</span>
        </span>
      </header>
      <p className="doc" aria-label={`${NAME[side]}'s copy of the document`}>
        {caretAfter === null ? <span className="caret" style={{ background: COLOR[side] }} aria-hidden="true" /> : null}
        {r.chars.map((c) => (
          <span key={c.id} className="ch" style={{ color: COLOR[c.by] }}>
            {c.ch}
            {caretAfter === c.id ? <span className="caret" style={{ background: COLOR[side] }} aria-hidden="true" /> : null}
          </span>
        ))}
      </p>
      <form className="pane-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={`type-${side}`}>Text {NAME[side]} types {side === 'O' ? 'at the start' : 'at the end'}</label>
        <input id={`type-${side}`} className="field" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`${NAME[side]} types ${side === 'O' ? 'at the start' : 'at the end'}`} maxLength={30} autoComplete="off" />
        <button type="submit" className="btn btn-solid" disabled={!draft}>Type</button>
      </form>
    </section>
  );
}

export default function DocMerge() {
  const [s, dispatch] = useReducer(reduce, undefined, initial);
  const pending = s.outbox.O.length + s.outbox.M.length;
  const scripted = s.queue.length > 0;

  useEffect(() => {
    if (!scripted) return;
    const t = setInterval(() => dispatch({ type: 'tick' }), 240);
    return () => clearInterval(t);
  }, [scripted]);

  const hasPending = pending > 0;
  useEffect(() => {
    if (!s.online || !hasPending) return;
    const t = setInterval(() => dispatch({ type: 'flush' }), 320);
    return () => clearInterval(t);
  }, [s.online, hasPending]);

  const same = textOf(s.rep.O) === textOf(s.rep.M);
  const state = same && !hasPending ? 'converged' : 'diverged';

  return (
    <div className="chapter-body">
        <div className="toolbar">
          <button type="button" className="btn btn-solid" onClick={() => dispatch({ type: 'script' })} disabled={scripted}>Type at both ends at once</button>
          <button type="button" className={`btn ${s.online ? 'btn-warn' : 'btn-solid'}`} onClick={() => dispatch({ type: 'online', on: !s.online })}>
            {s.online ? 'Stop the realtime process' : 'Start it again'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'reset' })}>Reset</button>
        </div>
        <div className="panes">
          <Pane side="O" s={s} onType={(text) => dispatch({ type: 'type', who: 'O', text })} />
          <Pane side="M" s={s} onType={(text) => dispatch({ type: 'type', who: 'M', text })} />
        </div>
        <p className={`converge converge-${state}`} role="status">
          {state === 'converged'
            ? `Both copies are identical (${textOf(s.rep.O).length} characters). Every edit is applied exactly once.`
            : s.online
              ? 'Copies differ for a moment: edits are travelling.'
              : `The realtime process is down. ${pending} edit${pending === 1 ? ' is' : 's are'} waiting in the browsers, and each person keeps typing.`}
        </p>
        <p className="hint">
          Stop the process, type in both copies, then start it again: the copies meet in the same order and nothing is duplicated. Orange is Olivia&apos;s text, teal is Mateo&apos;s. This is a small in-page merge shown as an illustration; the real app uses Yjs, and its documents are plain text with no remote cursors.
        </p>
        <TourLabel className="tour-label" />
    </div>
  );
}
