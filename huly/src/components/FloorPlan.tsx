'use client';
import { useEffect, useReducer, useState, type FormEvent } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { TourLabel } from '@showcase/kit';

type PersonId = 'O' | 'M';
type RoomId = 'lobby' | 'standup' | 'leadership';
interface Msg { id: number; who: PersonId; text: string }
interface PState { room: RoomId | null; silent: boolean; age: number }
interface State {
  actor: PersonId;
  people: Record<PersonId, PState>;
  chat: Record<RoomId, Msg[]>;
  log: string[];
  nextId: number;
}

const EXPIRY = 30;
const PEOPLE: Record<PersonId, { name: string; color: string }> = {
  O: { name: 'Olivia', color: 'var(--accent)' },
  M: { name: 'Mateo', color: 'var(--accent-2)' },
};
const ROOMS: Record<RoomId, { name: string; note: string; private?: boolean }> = {
  lobby: { name: 'Lobby', note: 'Open room' },
  standup: { name: 'Standup', note: 'Daily at 9:30' },
  leadership: { name: 'Leadership', note: 'Private room', private: true },
};

const initial = (): State => ({
  actor: 'O',
  people: { O: { room: 'standup', silent: false, age: 0 }, M: { room: 'lobby', silent: false, age: 0 } },
  chat: { lobby: [], standup: [{ id: 1, who: 'O', text: 'Morning everyone' }], leadership: [] },
  log: ['Olivia is in Standup. Mateo is in the Lobby.'],
  nextId: 2,
});

type Action =
  | { type: 'actor'; who: PersonId }
  | { type: 'enter'; room: RoomId }
  | { type: 'lose' }
  | { type: 'tick' }
  | { type: 'skip' }
  | { type: 'send'; text: string }
  | { type: 'reset' };

const say = (log: string[], line: string) => [line, ...log].slice(0, 6);

function reduce(s: State, a: Action): State {
  const who = s.actor;
  const me = s.people[who];
  switch (a.type) {
    case 'actor':
      return { ...s, actor: a.who };
    case 'enter': {
      if (me.silent) return s;
      const leaving = me.room === a.room;
      return {
        ...s,
        people: { ...s.people, [who]: { room: leaving ? null : a.room, silent: false, age: 0 } },
        log: say(s.log, leaving ? `${PEOPLE[who].name} left ${ROOMS[a.room].name}.` : `${PEOPLE[who].name} joined ${ROOMS[a.room].name}.`),
      };
    }
    case 'lose':
      if (!me.room || me.silent) return s;
      return {
        ...s,
        people: { ...s.people, [who]: { ...me, silent: true, age: 0 } },
        log: say(s.log, `${PEOPLE[who].name} closed the laptop: no goodbye, heartbeats stop.`),
      };
    case 'tick':
    case 'skip': {
      const step = a.type === 'tick' ? 1 : 10;
      let log = s.log;
      const people = { ...s.people };
      for (const id of ['O', 'M'] as PersonId[]) {
        const p = people[id];
        if (!p.silent) continue;
        const age = p.age + step;
        if (age >= EXPIRY) {
          people[id] = { room: null, silent: false, age: 0 };
          log = say(log, `${PEOPLE[id].name} removed after ${EXPIRY} s without a heartbeat.`);
        } else people[id] = { ...p, age };
      }
      return { ...s, people, log };
    }
    case 'send': {
      if (!me.room || me.silent) return s;
      const text = a.text.trim().slice(0, 140);
      if (!text) return s;
      const msg: Msg = { id: s.nextId, who, text };
      return { ...s, nextId: s.nextId + 1, chat: { ...s.chat, [me.room]: [...s.chat[me.room], msg] } };
    }
    case 'reset':
      return initial();
  }
}

function Dot({ id, silent, age }: { id: PersonId; silent?: boolean; age?: number }) {
  const p = PEOPLE[id];
  return (
    <motion.span
      layoutId={`dot-${id}`}
      className={`dot${silent ? ' dot-silent' : ''}`}
      style={{ background: p.color, opacity: silent ? Math.max(0.35, 1 - (age ?? 0) / EXPIRY) : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      aria-hidden="true"
    >
      {id}
    </motion.span>
  );
}

export default function FloorPlan() {
  const [s, dispatch] = useReducer(reduce, undefined, initial);
  const [draft, setDraft] = useState('');
  const anySilent = s.people.O.silent || s.people.M.silent;

  useEffect(() => {
    if (!anySilent) return;
    const t = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(t);
  }, [anySilent]);

  const me = s.people[s.actor];
  const actorName = PEOPLE[s.actor].name;
  const room = me.room;
  const canChat = !!room && !me.silent;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'send', text: draft });
    setDraft('');
  };

  const dotsIn = (r: RoomId | null) =>
    (['O', 'M'] as PersonId[]).filter((id) => s.people[id].room === r).map((id) => <Dot key={id} id={id} silent={s.people[id].silent} age={s.people[id].age} />);

  return (
    <MotionConfig reducedMotion="user">
      <div className="chapter-body">
        <div className="toolbar" role="group" aria-label="Who are you moving">
          <span className="mono-label" id="actor-label">Acting as</span>
          {(['O', 'M'] as PersonId[]).map((id) => (
            <button key={id} type="button" className="seg" aria-pressed={s.actor === id} onClick={() => dispatch({ type: 'actor', who: id })}>
              <span className="seg-dot" style={{ background: PEOPLE[id].color }} aria-hidden="true" />
              {PEOPLE[id].name}
            </button>
          ))}
          <span className="toolbar-gap" />
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'lose' })} disabled={!room || me.silent}>
            {actorName} loses connection
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'skip' })} disabled={!anySilent}>
            Skip 10 s
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'reset' })}>
            Reset
          </button>
        </div>

        <div className="plan-grid">
          <LayoutGroup id="plan">
           <div>
            <div className="plan" role="group" aria-label="Office floor plan. Choose a room to move the selected person into it.">
              {(Object.keys(ROOMS) as RoomId[]).map((id) => {
                const here = me.room === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`room room-${id}`}
                    aria-pressed={here}
                    disabled={me.silent}
                    onClick={() => dispatch({ type: 'enter', room: id })}
                  >
                    <span className="room-plate">
                      <span className="mono-label">{ROOMS[id].private ? 'Private' : 'Room'}</span>
                      <strong>{ROOMS[id].name}</strong>
                    </span>
                    <span className="room-note">{ROOMS[id].note}</span>
                    <span className="sr-only">{here ? `${actorName} is here. Press to leave.` : `Press to move ${actorName} in.`}</span>
                    <span className="room-dots">{dotsIn(id)}</span>
                  </button>
                );
              })}
            </div>
            <div className="outside" aria-hidden="true">
              <span className="mono-label">Not in a room</span>
              <span className="outside-dots">{dotsIn(null)}</span>
            </div>
           </div>
          </LayoutGroup>

          <ul className="ledger" aria-label="Presence">
            {(['O', 'M'] as PersonId[]).map((id) => {
              const p = s.people[id];
              return (
                <li key={id} className="ledger-row">
                  <span className="seg-dot" style={{ background: PEOPLE[id].color }} aria-hidden="true" />
                  <span className="ledger-name">{PEOPLE[id].name}</span>
                  <span className="ledger-state">
                    {p.silent ? `silent ${p.age} s of ${EXPIRY}` : p.room ? `in ${ROOMS[p.room].name}` : 'not in a room'}
                  </span>
                  {p.silent ? (
                    <span className="meter" role="progressbar" aria-label={`${PEOPLE[id].name} heartbeat gap`} aria-valuemin={0} aria-valuemax={EXPIRY} aria-valuenow={p.age}>
                      <span style={{ width: `${(p.age / EXPIRY) * 100}%` }} />
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="chat-grid">
          <section className="chat" aria-label={room ? `${ROOMS[room].name} chat` : 'Chat'}>
            <header className="chat-head">
              <strong>{room ? `${ROOMS[room].name} chat` : 'Chat'}</strong>
              <span className="badge badge-live">{me.silent ? 'Reconnecting' : 'Live'}</span>
            </header>
            <ol className="chat-log">
              {room && s.chat[room].length === 0 ? <li className="chat-empty">No messages in this room yet.</li> : null}
              {!room ? <li className="chat-empty">{actorName} is not in a room. Pick one on the plan to read and write its chat.</li> : null}
              {room
                ? s.chat[room].map((m) => (
                    <li key={m.id} className="chat-msg">
                      <span className="chat-who" style={{ color: PEOPLE[m.who].color }}>{PEOPLE[m.who].name}</span>
                      <span>{m.text}</span>
                    </li>
                  ))
                : null}
            </ol>
            <form className="chat-form" onSubmit={submit}>
              <label className="sr-only" htmlFor="chat-input">Message as {actorName}</label>
              <input id="chat-input" className="field" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={canChat ? `Write a message as ${actorName}` : 'Join a room to chat'} disabled={!canChat} maxLength={140} autoComplete="off" />
              <button type="submit" className="btn btn-solid" disabled={!canChat || !draft.trim()}>Send</button>
            </form>
          </section>
          <div className="log" role="log" aria-label="What just happened">
            <span className="mono-label">Presence log</span>
            <ul>
              {s.log.map((l, i) => <li key={`${i}-${l}`}>{l}</li>)}
            </ul>
            <p className="log-note">
              The real app sends a heartbeat every 10 seconds. Someone who disappears is removed after 30 seconds. Here the timer runs in real seconds; Skip 10 s fast-forwards it.
            </p>
          </div>
        </div>

        <TourLabel className="tour-label" />
      </div>
    </MotionConfig>
  );
}
