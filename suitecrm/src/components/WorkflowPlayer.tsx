'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TourLabel } from '@showcase/kit';
import { ACTORS, BACKOFF_SECONDS, EMPTY_STATE, LEASE_SECONDS, SCENARIOS, fmtClock, type Frame, type Step } from '../lib/workflow-model';

const STEP_SECONDS = 1.6;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Pill({ status }: { status: string }) {
  return <span className="pill" data-status={status}>{status === 'none' ? 'not created' : status.toLowerCase()}</span>;
}

function StepTile({ n, title, step }: { n: number; title: string; step: Step }) {
  return (
    <div className="tile" key={`s${n}-${step.status}-${step.attempts}`}>
      <p className="tile__k">Step {n}: {title}</p>
      <p className="tile__v"><Pill status={step.status} /> <span className="mono">{step.attempts} attempt{step.attempts === 1 ? '' : 's'}</span></p>
      <p className="tile__n">{step.note || ' '}</p>
    </div>
  );
}

export function WorkflowPlayer() {
  const [sid, setSid] = useState<(typeof SCENARIOS)[number]['id']>('qualifying');
  const [idx, setIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [retried, setRetried] = useState(false);
  const [fast, setFast] = useState(false);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const clockVal = useRef({ v: 0 });
  const ledger = useRef<HTMLDivElement>(null);

  const scenario = SCENARIOS.find((s) => s.id === sid)!;
  const frames: Frame[] = retried && scenario.afterRetry ? [...scenario.frames, ...scenario.afterRetry] : scenario.frames;
  const last = frames.length - 1;
  const frame = idx >= 0 ? frames[Math.min(idx, last)]! : null;
  const st = frame ? frame.state : EMPTY_STATE;
  const atDeadLetter = !!scenario.afterRetry && !retried && idx === scenario.frames.length - 1;

  const stop = () => {
    tl.current?.kill();
    tl.current = null;
    setPlaying(false);
  };
  useEffect(() => {
    const ref = tl;
    return () => void ref.current?.kill();
  }, []);

  /** One GSAP timeline per play: a call per frame, spaced by the step time. Reduced motion changes how fast text appears, not whether it does. */
  const playRange = (from: number, to: number) => {
    tl.current?.kill();
    const t = gsap.timeline({ onComplete: () => setPlaying(false) });
    const gap = fast ? STEP_SECONDS / 2 : STEP_SECONDS;
    for (let k = from; k <= to; k++) t.call(() => setIdx(k), [], (k - from) * gap);
    t.to({}, { duration: 0.01 }, (to - from) * gap + 0.01);
    tl.current = t;
    setPlaying(true);
  };

  const pickScenario = (id: typeof sid) => {
    stop();
    setSid(id);
    setIdx(-1);
    setRetried(false);
  };
  const onPlay = () => {
    if (playing) return stop();
    if (idx >= last) {
      setRetried(false);
      setIdx(-1);
      return playRange(0, scenario.frames.length - 1);
    }
    playRange(idx + 1, last);
  };
  const onStep = () => {
    stop();
    setIdx((i) => Math.min(i + 1, last));
  };
  const onRestart = () => {
    stop();
    setIdx(-1);
    setRetried(false);
  };
  const onRetry = () => {
    stop();
    const total = scenario.frames.length + scenario.afterRetry!.length - 1;
    setRetried(true);
    playRange(scenario.frames.length, total);
  };

  // data transition: move the packet to the acting node, count the clock to the frame's time, keep the current row in view
  useEffect(() => {
    const i = frame ? ACTORS.findIndex((a) => a.id === frame.actor) : 0;
    const left = `${((i + 0.5) / ACTORS.length) * 100}%`;
    const quick = reduced();
    if (dot.current) gsap.to(dot.current, { left, duration: quick ? 0 : 0.55, ease: 'power2.inOut', overwrite: true });
    const to = frame ? frame.t : 0;
    gsap.to(clockVal.current, {
      v: to,
      duration: quick ? 0 : Math.min(1.2, 0.3 + Math.abs(to - clockVal.current.v) / 600),
      ease: 'power1.out',
      overwrite: true,
      onUpdate: () => {
        if (clock.current) clock.current.textContent = fmtClock(clockVal.current.v);
      },
    });
    const box = ledger.current;
    const row = box?.querySelector<HTMLElement>('[data-current="true"]');
    if (box && row) box.scrollTo({ top: row.offsetTop - 12, behavior: quick ? 'auto' : 'smooth' });
    else if (box) box.scrollTo({ top: 0 });
  }, [frame]);

  return (
    <div className="player">
      <TourLabel className="tour-label">
        Product tour: illustrative, uses synthetic data, and is not connected to the application or any backend. The frames are scripted from the app&apos;s documented run model; nothing here is a live worker.
      </TourLabel>

      <div className="player__bar">
        <div className="seg" role="group" aria-label="Choose a scenario">
          {SCENARIOS.map((s) => (
            <button key={s.id} type="button" className="seg__b" aria-pressed={s.id === sid} onClick={() => pickScenario(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <p className="player__summary">{scenario.summary}</p>

      <div className="stage" aria-hidden="true">
        <div className="stage__nodes">
          {ACTORS.map((a) => {
            const dead = (a.id === 'workerA' && st.workerA === 'dead') || (a.id === 'workerB' && st.workerB === 'dead');
            const busy = (a.id === 'workerA' && st.workerA === 'busy') || (a.id === 'workerB' && st.workerB === 'busy');
            return (
              <span key={a.id} className="node" data-active={frame?.actor === a.id} data-dead={dead} data-busy={busy}>
                <span className="node__d" />
                <span className="node__l">{a.label}</span>
                {dead ? <span className="node__x">killed</span> : null}
              </span>
            );
          })}
        </div>
        <div className="stage__track">
          <span ref={dot} className="stage__dot" style={{ left: `${(0.5 / ACTORS.length) * 100}%` }} />
        </div>
        <p className="stage__clock">demo clock <span ref={clock} className="mono">+00:00</span></p>
      </div>

      <div className="player__ctl">
        <button type="button" className="btn btn--primary" onClick={onPlay}>
          {playing ? 'Pause' : idx >= last ? 'Replay' : idx < 0 ? 'Play run' : 'Resume'}
        </button>
        <button type="button" className="btn" onClick={onStep} disabled={idx >= last}>Step</button>
        <button type="button" className="btn" onClick={onRestart} disabled={idx < 0 && !retried}>Reset</button>
        <button type="button" className="btn" aria-pressed={fast} onClick={() => setFast((f) => !f)}>Speed: {fast ? '2x' : '1x'}</button>
        {scenario.afterRetry ? (
          <button type="button" className="btn btn--amber" onClick={onRetry} disabled={!atDeadLetter} aria-describedby="retry-hint">
            Owner: Retry dead letter
          </button>
        ) : null}
      </div>
      {scenario.afterRetry ? (
        <p id="retry-hint" className="hint">
          {retried ? 'Retried: the job went back to the queue with a fresh set of attempts.' : atDeadLetter ? 'The run is a dead letter. Retry is what an owner presses on Events and jobs.' : `Retry unlocks when the run reaches its dead letter. Backoff between attempts: ${BACKOFF_SECONDS.map((s) => (s >= 3600 ? `${s / 3600} h` : s >= 60 ? `${s / 60} min` : `${s} s`)).join(', ')}.`}
        </p>
      ) : (
        <p className="hint">Lease length in this model: {LEASE_SECONDS} s (the app&apos;s default). Press Step to go one event at a time.</p>
      )}

      <div className="player__grid">
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable so keyboard users can scroll it */}
        <div ref={ledger} className="ledger" role="region" aria-label="Run ledger, scrollable" tabIndex={0}>
          <ol>
            {frames.map((f, i) => (
              <li key={`${sid}-${i}`} className="entry" data-tone={f.tone} data-state={i < idx ? 'done' : i === idx ? 'current' : 'next'} data-current={i === idx}>
                <span className="entry__t mono">{fmtClock(f.t)}</span>
                <span className="entry__a">{ACTORS.find((a) => a.id === f.actor)!.label}</span>
                <span className="entry__h">{f.title}</span>
                <span className="entry__d">{f.detail}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="board">
          <div role="status" className="now">
            <p className="tile__k">Now</p>
            <p className="now__t">{frame ? frame.title : 'Nothing has happened yet. Press Play run or Step.'}</p>
          </div>
          <div className="board__row">
            <div className="tile" key={`ev-${st.event}`}>
              <p className="tile__k">Outbox event</p>
              <p className="tile__v"><Pill status={st.event === 'none' ? 'none' : st.event === 'pending' ? 'PENDING' : 'SUCCEEDED'} /> <span className="mono">opportunity.won</span></p>
              <p className="tile__n">{st.event === 'dispatched' ? 'dispatched by the relay' : st.event === 'pending' ? 'written with the change' : ' '}</p>
            </div>
            <div className="tile" key={`run-${st.run}`}>
              <p className="tile__k">Workflow run</p>
              <p className="tile__v"><Pill status={st.run} /></p>
              <p className="tile__n">{st.runNote || ' '}</p>
            </div>
          </div>
          <div className="board__row">
            <StepTile n={1} title="create a task" step={st.steps[0]} />
            <StepTile n={2} title="e-mail the owners" step={st.steps[1]} />
          </div>
          <div className="board__row">
            <div className="tile tile--big" key={`t${st.tasks}`}>
              <p className="tile__k">Tasks created</p>
              <p className="tile__big mono">{st.tasks}</p>
            </div>
            <div className="tile">
              <p className="tile__k">Job and lease</p>
              <p className="tile__n tile__n--ink">{st.job}</p>
              <p className="tile__n">Worker A: {st.workerA}. Worker B: {st.workerB}.</p>
            </div>
          </div>
          <div className="tile">
            <p className="tile__k">E-mails delivered (Message-ID)</p>
            {st.mails.length === 0 ? <p className="tile__n">none yet</p> : (
              <ul className="mails">
                {st.mails.map((m, i) => (
                  <li key={i} className="mail" data-dup={m.copy > 1}>
                    <span className="mono">{m.to}</span>
                    <span className="mono mail__id">{m.messageId}</span>
                    {m.copy > 1 ? <span className="pill" data-status="DEAD">repeat of the same message</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
