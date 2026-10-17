'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Shot, TourLabel } from '@showcase/kit';

type Step = {
  title: string;
  short: string;
  body: string;
  where: string;
  shot?: { src: string; alt: string; caption: string; width: number; height: number; portrait?: boolean };
  link?: [string, string];
  chip?: string;
};

const steps: Step[] = [
  {
    title: 'Add a person and a birthday',
    short: 'Person and birthday',
    body: 'Add a person, then add an important date to their page. Birthdays and anniversaries are a month and day with an optional year (no year, no age), and the page says how many days remain.',
    where: 'People, Add person, then + Date on the person page',
    shot: {
      src: 'person-desktop-1440x900.webp',
      alt: 'The person page for Mara Quinn in the Kin app: details, a Friends tag, three relationships such as "Mara is the child of Ines Quinn", the important date "Birthday: October 19 (1988) next in 3 days" and two interactions.',
      caption: 'A person page with synthetic data: the birthday reads "next in 3 days" and Home lists it under Coming up.',
      width: 1440,
      height: 900,
    },
  },
  {
    title: 'Record an interaction',
    short: 'Interaction',
    body: 'Log what you did together on the person page, then tag them, link a relationship (each carries an inverse label) or set a reminder. Reminders are shown in the app; nothing is sent.',
    where: '+ Interaction, Edit tags, + Relationship, + Reminder',
    shot: {
      src: 'person-mobile-390x844.webp',
      alt: 'The same person page on a phone: Mara Quinn with Edit and Delete person buttons, tags, relationships, the birthday, and an Interactions list that starts with a Meal on Oct 12, 2026.',
      caption: 'The same page at 390 pixels wide, scrolled to the interactions timeline.',
      width: 390,
      height: 844,
      portrait: true,
    },
  },
  {
    title: 'Write a journal entry offline',
    short: 'Write offline',
    body: 'In the journal editor you can opt in to keep a draft on this device. It is off by default, and without it nothing is stored in the browser. Drafts show local-only and synced states, and sync on their own when you reconnect.',
    where: 'Journal, New entry, "Keep a draft on this device"',
    shot: {
      src: 'journal-editor-desktop-1440x900.webp',
      alt: 'The New journal entry form in the Kin app: an unchecked checkbox "Keep a draft on this device (opt-in, works offline)", Title, Date, a large Entry box, People mentioned checkboxes and a Save entry button.',
      caption: 'The real editor, with the opt-in checkbox at the top.',
      width: 1440,
      height: 900,
    },
    link: ['#offline', 'Try the offline draft below'],
  },
  {
    title: 'Reconnect and resolve a conflict',
    short: 'Resolve a conflict',
    body: 'Every entry has a version, and an edit says which version it started from. If the entry changed meanwhile, the save is refused with the current copy rather than overwriting it. The editor then shows both versions and lets you keep yours, keep the server’s, or combine them.',
    where: 'The conflict view in the journal editor',
    link: ['#offline', 'Walk through a conflict below'],
  },
  {
    title: 'Export everything',
    short: 'Export',
    body: 'One download gives you everything you have stored, as a file. It is the way out of the app: no vendor lock-in.',
    where: 'Settings, Privacy and data, Download my data',
    chip: 'kin-export.json',
  },
  {
    title: 'Delete a person under a clear policy',
    short: 'Delete a person',
    body: 'Deleting a person removes their dates, interactions, reminders, relationships and journal mention links. Journal entries are kept. The confirmation dialog states this before you confirm.',
    where: 'Person page, Delete person',
    link: ['#deletion', 'See what is removed and kept'],
  },
];

export function Tour() {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = steps[i];

  const onKey = (e: KeyboardEvent) => {
    const n = steps.length;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % n :
      e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i + n - 1) % n :
      e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    setI(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="k-tour-wrap">
      <TourLabel className="k-tour">
        Product tour: a guided walkthrough of the defining workflow. The screens are real screenshots of the app with synthetic data; nothing here is connected to the application.
      </TourLabel>
      <div className="k-tour-grid">
        <div role="tablist" aria-label="Defining workflow, six steps" aria-orientation="vertical" className="k-steps">
          {steps.map((st, n) => (
            <button
              key={st.title}
              ref={(el) => { refs.current[n] = el; }}
              role="tab"
              id={`tour-tab-${n}`}
              aria-selected={n === i}
              aria-controls="tour-panel"
              tabIndex={n === i ? 0 : -1}
              className="k-step"
              onClick={() => setI(n)}
              onKeyDown={onKey}
            >
              <span className="k-step-n" aria-hidden="true">{n + 1}</span>
              <span>{st.short}</span>
            </button>
          ))}
        </div>
        <div role="tabpanel" id="tour-panel" aria-labelledby={`tour-tab-${i}`} className="k-panel k-paper" key={i}>
          <div className="k-panel-text">
            <p className="k-kicker">Step {i + 1} of {steps.length}</p>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <p className="k-where"><span>In the app:</span> {s.where}</p>
            {s.chip ? <p><code className="k-chip-file">{s.chip}</code></p> : null}
            {s.link ? <p><a className="k-link" href={s.link[0]}>{s.link[1]}</a></p> : null}
            <div className="k-step-btns">
              <button type="button" className="k-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
              <button type="button" className="k-btn k-btn-primary" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next step</button>
            </div>
          </div>
          {s.shot ? (
            <Shot
              className={`k-frame k-panel-shot${s.shot.portrait ? ' is-portrait' : ''}`}
              src={s.shot.src}
              alt={s.shot.alt}
              caption={s.shot.caption}
              width={s.shot.width}
              height={s.shot.height}
            />
          ) : (
            <div className="k-panel-art" aria-hidden="true">
              {i === 3 ? <TwoVersions /> : <ExportSheet />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TwoVersions() {
  return (
    <svg viewBox="0 0 320 220" role="presentation">
      <g transform="rotate(-4 90 110)">
        <rect x="18" y="30" width="134" height="150" rx="6" fill="#fffaf2" stroke="#3b2a20" strokeOpacity=".35" />
        <path d="M34 62h100M34 82h84M34 102h96M34 122h60" stroke="#b4532a" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
        <text x="34" y="156" fontFamily="var(--font-display)" fontStyle="italic" fontSize="14" fill="#92401f">yours</text>
      </g>
      <g transform="rotate(3 230 110)">
        <rect x="168" y="22" width="134" height="150" rx="6" fill="#fffaf2" stroke="#3b2a20" strokeOpacity=".35" />
        <path d="M184 54h100M184 74h92M184 94h70M184 114h88" stroke="#3f6444" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
        <text x="184" y="148" fontFamily="var(--font-display)" fontStyle="italic" fontSize="14" fill="#3f6444">the server&apos;s</text>
      </g>
      <path d="M130 200q30 14 60 0" fill="none" stroke="#3b2a20" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
      <text x="160" y="216" textAnchor="middle" fontFamily="var(--font-display)" fontStyle="italic" fontSize="13" fill="#3b2a20">you choose</text>
    </svg>
  );
}

function ExportSheet() {
  return (
    <svg viewBox="0 0 320 220" role="presentation">
      <g transform="rotate(-3 160 110)">
        <rect x="70" y="20" width="180" height="170" rx="6" fill="#fffaf2" stroke="#3b2a20" strokeOpacity=".35" />
        <path d="M92 56h110M92 76h136M92 96h96M92 116h120M92 136h80" stroke="#6f8f72" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        <path d="M160 156v22m0 0l-9-9m9 9l9-9" stroke="#b4532a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
