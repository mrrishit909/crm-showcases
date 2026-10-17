'use client';
import { useState, useId } from 'react';
import { TourLabel } from '@showcase/kit';

const removed = [
  { id: 'dates', label: 'Important dates', n: 1, detail: 'Birthday: October 19 (1988)' },
  { id: 'interactions', label: 'Interactions', n: 2, detail: 'Meal, Oct 12, 2026 · Call, Sep 25, 2026' },
  { id: 'reminders', label: 'Reminders', n: 1, detail: 'Ask Mara about the pottery class dates' },
  { id: 'relationships', label: 'Relationships', n: 3, detail: 'sibling of Theo Quinn · friend of Jonas Weber · child of Ines Quinn' },
  { id: 'mentions', label: 'Journal mention links', n: 1, detail: '“Pottery dinner” mentions Mara Quinn' },
];

export function DeletionDemo() {
  const [gone, setGone] = useState(false);
  const id = useId();
  return (
    <div className="k-del">
      <TourLabel className="k-tour">
        Product tour: illustrative. A synthetic person and journal entry show the app&apos;s deletion policy. Nothing is deleted anywhere; the switch only previews the result.
      </TourLabel>
      <div className="k-del-bar">
        <button type="button" role="switch" aria-checked={gone} className="k-switch" onClick={() => setGone(!gone)}>
          <span className="k-switch-track" aria-hidden="true"><span className="k-switch-knob" /></span>
          <span>Delete Mara Quinn <em>({gone ? 'previewing the result' : 'switch to preview'})</em></span>
        </button>
        <p className="k-small" id={`${id}-live`} role="status">
          {gone ? 'Mara Quinn is deleted. Her dates, interactions, reminders, relationships and mention links went with her. The journal entry stayed.' : 'Mara Quinn exists, with everything below attached to her.'}
        </p>
      </div>

      <div className={`k-del-grid${gone ? ' is-gone' : ''}`}>
        <section className="k-paper k-tape k-person" aria-labelledby={`${id}-p`}>
          <h3 id={`${id}-p`} className="k-h3">{gone ? 'Mara Quinn (deleted)' : 'Mara Quinn'}</h3>
          <p className="k-kicker">What deleting a person removes</p>
          <ul className="k-rows">
            {removed.map((r, n) => (
              <li key={r.id} className="k-row-item" style={{ ['--n' as string]: n }} data-gone={gone}>
                <span className="k-row-label">{r.label} <b>{r.n}</b></span>
                <span className="k-row-detail">{r.detail}</span>
                <span className="k-stamp is-removed" aria-hidden={!gone}>{gone ? 'removed' : ''}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="k-paper k-kept" aria-labelledby={`${id}-j`}>
          <h3 id={`${id}-j`} className="k-h3">Journal</h3>
          <p className="k-kicker">What it keeps</p>
          <article className="k-entry">
            <h4>Pottery dinner</h4>
            <p>Dinner at the noodle place. She is thinking about teaching a pottery class.</p>
            <p className="k-mention-row">
              Mentions:{' '}
              <span className="k-mention" data-gone={gone}>Mara Quinn</span>
              {gone ? <span className="k-small"> mention link removed, text unchanged</span> : null}
            </p>
            <span className="k-stamp is-kept" aria-hidden="true">kept</span>
          </article>
          <p className="k-small">Journal entries are never deleted with a person. Account deletion is a separate action that asks for your password and a typed phrase, and removes everything in one transaction. Download my data exports everything first.</p>
        </section>
      </div>
    </div>
  );
}
