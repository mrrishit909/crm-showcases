'use client';
import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Ban, Check, CirclePlay, Flag, GitBranch, Hourglass, Mail, RotateCcw, SkipBack, SkipForward, TriangleAlert, UserPlus, ListChecks } from 'lucide-react';
import { TourLabel } from '@showcase/kit';
import { SCENARIOS, STAGES, type Frame, type Job } from '../lib/campaign-model';

const ICONS = [UserPlus, Hourglass, GitBranch, Mail, ListChecks, Flag];
const JOB_TONE: Record<Job['status'], string> = {
  queued: 'text-amber', running: 'text-amber', succeeded: 'text-mint', cancelled: 'text-coral', 'dead letter': 'text-coral',
};

export function CampaignPlayer() {
  const [sid, setSid] = useState(SCENARIOS[1].id);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sc = SCENARIOS.find((s) => s.id === sid)!;
  const f: Frame = sc.frames[i];
  const last = i === sc.frames.length - 1;
  const names = Object.keys(f.people);

  useEffect(() => {
    if (!playing) return;
    if (last) return setPlaying(false);
    const t = setTimeout(() => setI((n) => n + 1), 2200);
    return () => clearTimeout(t);
  }, [playing, i, last]);

  const pick = (id: string) => { setSid(id); setI(0); setPlaying(false); };

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-3xl border border-line bg-surface p-4 sm:p-6 lg:p-8">
        <TourLabel className="mb-5 text-sm text-muted" />
        <fieldset>
          <legend className="mb-2 text-sm font-semibold uppercase tracking-widest text-amber">Scenario</legend>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((s) => (
              <button key={s.id} type="button" aria-pressed={s.id === sid} onClick={() => pick(s.id)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${s.id === sid ? 'border-amber bg-amber text-bg' : 'border-line bg-bg hover:border-muted'}`}>{s.label}</button>
            ))}
          </div>
          <p className="mt-2 text-muted">{sc.blurb}</p>
        </fieldset>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-8">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rail">
              <div className="grid grid-cols-6 gap-1 text-center text-xs font-semibold uppercase tracking-wider text-muted sm:text-sm" aria-hidden>
                {STAGES.map((s) => <span key={s}>{s}</span>)}
              </div>
              <ul className="mt-2 space-y-3" aria-label="People in this campaign run">
                {names.map((n) => {
                  const p = f.people[n];
                  const bad = p.st === 'cancelled' || p.st === 'dead';
                  const label = p.st === 'done' ? 'finished' : p.st === 'cancelled' ? 'cancelled' : p.st === 'dead' ? 'dead letter' : `at ${STAGES[p.stage].toLowerCase()}`;
                  return (
                    <li key={n} className="rounded-2xl bg-bg p-3">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                        <span className="font-semibold">{n}</span>
                        <span className={bad ? 'text-coral' : p.st === 'done' ? 'text-mint' : 'text-muted'}>{label}</span>
                      </p>
                      <div className="relative mt-2 grid grid-cols-6 gap-1" aria-hidden>
                        <span className="rail-line absolute left-[8.33%] right-[8.33%] top-5 h-0.5 rounded" style={{ ['--p' as string]: `${(Math.min(p.stage, 5) / 5) * 100}%` }} />
                        {STAGES.map((_, k) => {
                          const Icon = bad && k === p.stage ? (p.st === 'cancelled' ? Ban : TriangleAlert) : k < p.stage || p.st === 'done' ? Check : ICONS[k];
                          const here = k === p.stage && p.st !== 'done';
                          return (
                            <span key={k} className="relative grid h-10 place-items-center">
                              <span className={`grid size-9 place-items-center rounded-full border-2 transition-colors duration-300 ${here ? (bad ? 'border-coral bg-bg text-coral' : 'border-amber bg-bg text-amber') : k <= p.stage || p.st === 'done' ? 'border-mint bg-mint text-bg' : 'border-line bg-bg text-muted'}`}>
                                <Icon className="size-4" />
                              </span>
                              {here ? <motion.span layoutId={`mark-${n}`} className={`absolute size-11 rounded-full border ${bad ? 'border-coral' : 'border-amber'}`} transition={{ type: 'spring', stiffness: 320, damping: 30 }} /> : null}
                            </span>
                          );
                        })}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => { setPlaying(false); setI((n) => Math.max(0, n - 1)); }} disabled={i === 0} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-muted disabled:opacity-40"><SkipBack aria-hidden className="size-4" />Back</button>
              <button type="button" onClick={() => { setPlaying(false); setI((n) => Math.min(sc.frames.length - 1, n + 1)); }} disabled={last} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-amber px-5 text-sm font-semibold text-bg hover:brightness-110 disabled:opacity-40"><SkipForward aria-hidden className="size-4" />{last ? 'End of scenario' : `Next: ${sc.frames[i + 1].action}`}</button>
              <button type="button" onClick={() => { if (last) setI(0); setPlaying((p) => !p); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-muted"><CirclePlay aria-hidden className="size-4" />{playing ? 'Pause' : last ? 'Play again' : 'Play through'}</button>
              <button type="button" onClick={() => { setI(0); setPlaying(false); }} disabled={i === 0} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-muted disabled:opacity-40"><RotateCcw aria-hidden className="size-4" />Reset</button>
            </div>
            <div className="mt-4 flex items-center gap-1.5" aria-hidden>
              {sc.frames.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${k <= i ? (f.tone === 'stop' && k === i ? 'bg-coral' : 'bg-amber') : 'bg-line'}`} />)}
            </div>
          </div>

          <div className="space-y-4">
            <div className={`rounded-2xl border p-4 ${f.tone === 'stop' ? 'border-coral/70' : f.tone === 'warn' ? 'border-amber/70' : 'border-line'}`} aria-live="polite" aria-atomic>
              <p className="text-sm text-muted">Step {i + 1} of {sc.frames.length} <span aria-hidden>&middot;</span> virtual clock <span className="font-mono text-ink">{f.at}</span></p>
              <h4 className="display mt-1 text-xl font-semibold">{f.title}</h4>
              <p className="mt-1">{f.text}</p>
            </div>

            <Panel title="Job queue now" empty="No jobs queued.">
              {f.jobs.map((j) => (
                <li key={j.who} className="flex flex-wrap items-baseline justify-between gap-x-3 py-1.5 text-sm">
                  <span><b>{j.who}</b> <span className="text-muted">{j.step}</span></span>
                  <span className={JOB_TONE[j.status]}>{j.status}{j.attempts !== undefined ? `, attempts ${j.attempts} of 5` : ''}{j.note ? ` (${j.note})` : ''}</span>
                </li>
              ))}
            </Panel>
            <Panel title="Local mail sink" empty="Nothing sent yet.">{f.outbox.map((o, k) => <li key={k} className="py-1.5 text-sm break-words">{o}</li>)}</Panel>
            <div className="grid gap-4 sm:grid-cols-2">
              <Panel title="Follow-up tasks" empty="None yet.">{f.tasks.map((t) => <li key={t} className="py-1.5 text-sm">{t}</li>)}</Panel>
              <Panel title="Suppression list" empty="Empty.">{f.suppressed.map((t) => <li key={t} className="py-1.5 text-sm break-words text-coral">{t}</li>)}</Panel>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

function Panel({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section className="rounded-2xl bg-bg p-4" aria-label={title}>
      <h5 className="text-sm font-semibold uppercase tracking-widest text-muted">{title}</h5>
      {children.length ? <ul className="mt-1 divide-y divide-line">{children}</ul> : <p className="mt-1 text-sm text-muted">{empty}</p>}
    </section>
  );
}
