/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- the verdict list scrolls when a pasted file is long, so it must be keyboard focusable */
'use client';
import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { TourLabel } from '@showcase/kit';
import { LIMITS, SAMPLE_CSV, check, type Check } from '../lib/import-model';

type Phase = 'edit' | 'checked' | 'running' | 'done';

export function ImportCheck() {
  const uid = useId();
  const [text, setText] = useState(SAMPLE_CSV);
  const [res, setRes] = useState<Check | null>(null);
  const [phase, setPhase] = useState<Phase>('edit');
  const bar = useRef<HTMLSpanElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const ref = timer;
    return () => void ref.current?.kill();
  }, []);

  const edit = (v: string) => {
    timer.current?.kill();
    setText(v);
    setRes(null);
    setPhase('edit');
  };
  const doCheck = () => {
    setRes(check(text));
    setPhase('checked');
  };
  const start = () => {
    setPhase('running');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const o = { v: 0 };
    // one chunk of up to 200 rows commits its rows, its errors and the new cursor together; the bar only shows that cursor moving
    timer.current = gsap.to(o, {
      v: 100,
      duration: reduce ? 0 : 1.1,
      ease: 'power1.inOut',
      onUpdate: () => bar.current && (bar.current.style.width = `${o.v}%`),
      onComplete: () => setPhase('done'),
    });
  };

  const rows = res?.rows ?? [];
  const errorRows = rows.filter((r) => r.errors.length);

  return (
    <div className="imp">
      <TourLabel className="tour-label">
        Product tour: illustrative, uses synthetic data, and is not connected to the application or any backend. The rules are copied from the app&apos;s import validation and run on the text below in your browser; nothing is uploaded or stored.
      </TourLabel>
      <div className="imp__grid">
        <div className="imp__in">
          <label htmlFor={`${uid}-csv`} className="imp__l">CSV text (header row first; edit it freely)</label>
          <textarea id={`${uid}-csv`} className="imp__ta mono" spellCheck={false} value={text} onChange={(e) => edit(e.target.value)} rows={13} />
          <div className="row">
            <button type="button" className="btn btn--primary" onClick={doCheck} disabled={phase === 'running'}>Check every row</button>
            <button type="button" className="btn" onClick={() => edit(SAMPLE_CSV)} disabled={text === SAMPLE_CSV && phase === 'edit'}>Reset to the sample</button>
          </div>
          <p className="hint">Modelled on the app&apos;s sample file with company names changed. Limits in the app: 1 MB, {LIMITS.rows.toLocaleString('en-US')} rows, {LIMITS.columns} columns, {LIMITS.cell} characters per cell. Columns are matched by header name; the app lets you remap them.</p>
        </div>

        <div className="imp__out" aria-live="polite">
          {phase === 'edit' ? (
            <div className="empty">
              <p className="empty__t">Nothing is imported until you check and start.</p>
              <p className="hint">Press Check every row. Every row gets its own verdict and every problem in it is listed, so the file can be fixed in one pass.</p>
            </div>
          ) : res?.problem ? (
            <div className="refusal"><h4>File refused</h4><p>{res.problem}</p></div>
          ) : (
            <>
              <ul className="counts" aria-label="Check summary">
                <li><b className="mono">{res!.valid}</b> valid</li>
                <li data-bad="true"><b className="mono">{res!.withErrors}</b> with errors</li>
                <li data-warn="true"><b className="mono">{res!.repeated}</b> repeated inside the file</li>
              </ul>
              <ol className="vrows" tabIndex={0} aria-label="Row verdicts">
                {rows.map((r) => (
                  <li key={r.n} className="vrow" data-v={r.errors.length ? 'bad' : r.repeatOf ? 'dup' : 'ok'}>
                    <span className="vrow__n mono">row {r.n}</span>
                    <span className="vrow__name">{r.name}{r.email ? <span className="vrow__e mono"> {r.email}</span> : null}</span>
                    <span className="vrow__v">
                      {r.errors.length ? r.errors.map((e) => `${e.message}${e.value ? ` (${e.value})` : ''}`).join('; ') : r.repeatOf ? `Valid, but repeated: same e-mail as row ${r.repeatOf}` : r.notes[0] ?? 'Valid'}
                    </span>
                  </li>
                ))}
              </ol>
              {phase === 'checked' ? (
                <div className="row">
                  <button type="button" className="btn btn--amber" onClick={start}>Start the import</button>
                  <p className="hint">Duplicate policy in this tour: skip. The app also offers update-without-erasing and report-the-row.</p>
                </div>
              ) : (
                <div className="run">
                  <p className="tile__k">Background processing: chunks of {LIMITS.chunk} rows, cursor committed with each chunk</p>
                  <span className="run__t"><span ref={bar} className="run__f" style={{ width: phase === 'done' ? '100%' : '0%' }} /></span>
                  {phase === 'done' ? (
                    <>
                      <p className="run__r" role="status"><b className="mono">{res!.created}</b> created, <b className="mono">{res!.skipped}</b> skipped, <b className="mono">{res!.withErrors}</b> rows with errors</p>
                      <p className="hint">{errorRows.length ? `Rows ${errorRows.map((r) => r.n).join(', ')} are listed with their row number and reason (the app also gives them as a CSV). ` : ''}Cells that start with = + - or @ are stored as typed text and neutralised when exported.</p>
                      <button type="button" className="btn" onClick={() => { setPhase('checked'); }}>Run it again from the check</button>
                    </>
                  ) : <p className="hint" role="status">Processing...</p>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
