import type { CSSProperties, ReactNode } from 'react';
import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { config } from '../site.config';
import FloorPlan from '../components/FloorPlan';
import Board from '../components/Board';
import DocMerge from '../components/DocMerge';
import Screens from '../components/Screens';
import Architecture from '../components/Architecture';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const GATE = [
  'lint',
  'strict typecheck',
  'unit',
  'integration: 32 tests with real WebSocket clients',
  'production build',
  'e2e: 19 tests, two browsers, worker restart',
  'backup and restore',
  'security recheck: 29',
  'container start (web and worker)',
  'live check: 20',
  'restart persistence',
  'npm audit --omit=dev: 0 vulnerabilities',
];

const EXTRA_LIMITS = [
  'Drag and drop is native and works with a mouse; touch and keyboard use the Move buttons on each card.',
  'Chat history is stored, but there is no editing, deletion, threading or file sharing.',
  'Chromium only. Accessibility is automated (axe) plus keyboard-reachable controls, with no manual screen-reader pass.',
  'Performance was not a requirement for this project and was not measured.',
];

function Head({ id, no, label, title, lead }: { id: string; no: string; label: string; title: string; lead?: string }) {
  return (
    <Reveal className="sec-head">
      <span className="mono-label">Room {no} / {label}</span>
      <h2 id={id}>{title}</h2>
      {lead ? <p className="lead">{lead}</p> : null}
    </Reveal>
  );
}

function Chapter({ id, no, title, real, children }: { id: string; no: string; title: string; real: string; children: ReactNode }) {
  return (
    <section className="chapter" id={id} aria-labelledby={`${id}-h`}>
      <Reveal className="chapter-head">
        <div>
          <span className="chapter-no" aria-hidden="true">{no}</span>
          <h3 id={`${id}-h`}>{title}</h3>
        </div>
        <p className="real-note"><strong>In the real app</strong>{real}</p>
      </Reveal>
      {children}
    </section>
  );
}

export default function Page() {
  const c = config;
  return (
    <>
      <header className="hero">
        <svg className="hero-plan" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <path className="draw" pathLength={1} d="M40 80 H620 V620 H40 Z" />
          <path className="draw" pathLength={1} d="M620 80 H1100 V340 H620" />
          <path className="draw" pathLength={1} d="M620 340 H1100 V620 H620" />
          <path className="door" d="M620 170 V230" />
          <path className="door" d="M620 440 V500" />
          <text x="60" y="108">LOBBY</text>
          <text x="640" y="108">STANDUP</text>
          <text x="640" y="598">LEADERSHIP / PRIVATE</text>
        </svg>
        <div className="wrap">
          <nav className="nav" aria-label="Sections">
            <a className="nav-mark" href="#main"><i aria-hidden="true" />{c.name}</a>
            <ul>
              <li><a href="#workflow">Workflow</a></li>
              <li><a href="#screens">Screens</a></li>
              <li><a href="#built">How it is built</a></li>
              <li><a href="#verified">Verified</a></li>
              <li><a href="#limits">Limits</a></li>
            </ul>
          </nav>
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow rise">{c.crm.appName}, inspired by {c.crm.inspiredBy}. A showcase, not the app.</p>
              <h1 className="rise" style={delay(80)}>Hearth <span>Commons</span></h1>
              <p className="hero-sentence rise" style={delay(200)}>{c.tagline}</p>
              <div className="hero-cta rise" style={delay(320)}>
                <a className="btn btn-solid" href="#workflow">Try the workflow</a>
                <a className="btn btn-ghost" href="#screens">See the real screens</a>
              </div>
            </div>
            <div className="rise" style={delay(260)}>
              <figure className="plate">
                <div className="only-wide">
                  <Shot src="room-desktop-1440x900.webp" width={1440} height={900} priority alt="Hearth Standup room at desktop size: a left navigation, a chat with Olivia Owner saying Morning everyone and Mateo Member saying Morning! Board updated., and an In this room panel with Olivia Owner present and a note about the 10 second heartbeat and 30 second removal." />
                </div>
                <div className="only-narrow">
                  <Shot src="room-mobile-390x844.webp" width={390} height={844} alt="Hearth Standup room at phone size: a top bar with a menu button, the chat with two messages and a message box, and below it the In this room panel listing Olivia Owner." />
                </div>
                <figcaption>REAL SCREEN / Standup room, the running app, synthetic data</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </header>

      <section className="sec" aria-labelledby="problem-h" id="problem">
        <div className="wrap">
          <Reveal className="sec-head">
            <span className="mono-label">Room 01 / The problem</span>
            <h2 id="problem-h">Four things a studio needs in one place</h2>
          </Reveal>
          <Reveal as="p" className="lede">{c.crm.problem}</Reveal>
          <ul className="legend">
            <li><a href="#chapter-board"><span className="mono-label">Boards</span><strong>Customer work on boards</strong><p>{c.implemented[0]}.</p><span className="go">Move a task</span></a></li>
            <li><a href="#chapter-room"><span className="mono-label">Rooms</span><strong>A place to meet</strong><p>{c.implemented[1]}.</p><span className="go">Join a room</span></a></li>
            <li><a href="#chapter-doc"><span className="mono-label">Documents</span><strong>Notes several people edit</strong><p>{c.implemented[3]}.</p><span className="go">Edit together</span></a></li>
            <li><a href="#chapter-board"><span className="mono-label">No lost work</span><strong>Conflicts are refused, not overwritten</strong><p>Every task has a version. An edit made against an old version is refused with a 409 and the current task is returned.</p><span className="go">Cause a conflict</span></a></li>
          </ul>
        </div>
      </section>

      <section className="sec" id="workflow" aria-labelledby="workflow-h">
        <div className="wrap">
          <Reveal className="sec-head">
            <span className="mono-label">Room 02 / The defining workflow</span>
            <h2 id="workflow-h">The workflow, in three stages</h2>
            <p className="lead">{c.crm.workflow} Each stage below is a small, working product tour on synthetic data.</p>
          </Reveal>

          <Chapter id="chapter-room" no="01" title="Join a room, see each other, talk" real="Presence is one row per connection with a heartbeat every 10 seconds; a reaper removes rows silent for 30 seconds and broadcasts the change. A person with two tabs appears once. Chat is stored, and a room's visibility is checked on every join.">
            <FloorPlan />
          </Chapter>
          <Chapter id="chapter-board" no="02" title="Move a task and watch the other screen follow" real="A move is committed by the REST API with the task's expected version. A stale version is a 409 version_conflict that returns the current task. Moves lock the board row and renumber positions, so concurrent moves never put two tasks in one place.">
            <Board />
          </Chapter>
          <Chapter id="chapter-doc" no="03" title="Edit one document together, then restart the process" real="Documents use Yjs. Every update is stored before it is broadcast, and a reconnecting client sends its state vector and receives exactly what it is missing, so edits made offline merge instead of overwriting. A restart closes sockets with code 1012 and clients reconnect on their own.">
            <DocMerge />
          </Chapter>
        </div>
      </section>

      <section className="sec" id="screens" aria-labelledby="screens-h">
        <div className="wrap">
          <Head id="screens-h" no="03" label="Real screens" title="The running app, as it is" lead="These are screenshots of the real application running with synthetic data. Pick a screen and a device to see the capture and what is in it." />
          <Screens />
        </div>
      </section>

      <section className="sec" id="built" aria-labelledby="built-h">
        <div className="wrap">
          <Head id="built-h" no="04" label="How it is built" title="Two long-running processes and one database" lead="The web app and a separate realtime worker share one PostgreSQL database. Choose a step to light up the path it uses." />
          <Architecture />
          <Reveal as="div" className="stack-row" >
            <p className="mono-label" style={{ margin: '40px 0 12px' }}>Stack</p>
            <ul className="chips">{c.stack.map((s) => <li key={s} className="chip chip-stack">{s}</li>)}</ul>
          </Reveal>
        </div>
      </section>

      <section className="sec" id="verified" aria-labelledby="verified-h">
        <div className="wrap verify">
          <Reveal className="verify-copy">
            <span className="mono-label">Room 05 / What was verified</span>
            <h2 id="verified-h">Passed from a fresh clone</h2>
            <p className="stamp" aria-hidden="true">2a04b27</p>
            <p>The fresh-clone gate passed at commit 2a04b27. The gate, as the CRM&apos;s own record lists it:</p>
            <p className="record">{c.verified[0].value}</p>
            <p className="record">{c.verified[1].value}</p>
          </Reveal>
          <Reveal>
            <ul className="chips">{GATE.map((g) => <li key={g} className="chip">{g}</li>)}</ul>
          </Reveal>
        </div>
      </section>

      <section className="sec" id="limits" aria-labelledby="limits-h">
        <div className="wrap">
          <Head id="limits-h" no="06" label="Honest limits" title="What it does not do" lead="Read these before you assume anything. The same list is in the CRM's own review packet." />
          <ul className="limits">
            {[...c.limits, ...EXTRA_LIMITS].map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </section>

      <section className="sec" id="links" aria-labelledby="links-h">
        <div className="wrap">
          <Head id="links-h" no="07" label="Links" title="Where to go next" />
          <LinkRow config={c} className="links" linkClassName="link" />
          <div className="foot">
            <p>Hearth is an original implementation, inspired by {c.crm.inspiredBy}. This site is not affiliated with {c.crm.inspiredBy}.</p>
            <p>Screens are real captures of the running app with synthetic data. The tours are illustrations on small in-page data and are not connected to any backend.</p>
          </div>
        </div>
      </section>
    </>
  );
}
