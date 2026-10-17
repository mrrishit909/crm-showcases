import type { ReactNode } from 'react';
import { LinkRow, Reveal, Shot, TourLabel } from '@showcase/kit';
import { config } from '../site.config';
import Palette from '../components/Palette';
import SplitPane from '../components/SplitPane';
import KeyLifecycle from '../components/KeyLifecycle';
import Diagram from '../components/Diagram';

const WORKFLOW = [
  'Create a company and contact through the REST API',
  'Find them in the UI',
  'Move a deal with the keyboard',
  'See exactly one signed webhook delivery, with its attempt log',
  'Revoke the API key and the access stops',
];

const PILLARS = [
  ['Every record, one API', 'Versioned REST under /api/v1 for companies, contacts and deals, with schema validation, cursor pagination, filter allowlists and a generated OpenAPI document.'],
  ['Keyboard first', 'A command palette on Ctrl or Cmd plus K, G then D, C or O to navigate, J and K for rows, square brackets to move a deal between stages.'],
  ['Signed webhooks', 'company.created, contact.created, deal.created and deal.stage_changed leave through a transactional outbox, with retries and a per-attempt log.'],
  ['Keys that can be taken back', 'Scoped Bearer keys, stored as SHA-256 hashes and shown once. Revoking one takes effect immediately.'],
];

// Verified counts below are copied from config.verified (the fresh-clone gate at commit 92590dd). No totals are summed.
const TALLY: [string, string, string][] = [
  ['59', 'Integration tests', 'against real PostgreSQL, including migrations-versus-schema drift'],
  ['19', 'End-to-end tests', 'Playwright, including axe and a CSP-violation fixture'],
  ['24', 'Live security checks', 'on the rebuilt preview'],
  ['39', 'Security recheck tests', 'listed separately in the gate record'],
];

const GATE_ALSO = [
  'npm ci, lint and strict typecheck',
  'Unit tests: security 13, auth 8, ui 6, app 9',
  'Production build (Next 16.4.2, Turbopack)',
  'Backup and restore smoke',
  'Container build, healthy start, restart persistence',
  'next dev smoke under the CSP',
];

const MORE_LIMITS = [
  'Single currency (USD) and no email sending',
  'No import or export screen',
  'Pipeline stages are seeded: there is no stage editor and the deal list has no kanban view',
  'Contact text search degrades with very large per-workspace row counts',
];

function Sec({ n, label, id, children }: { n: string; label: string; id: string; children: ReactNode }) {
  return (
    <section id={id} className="sec" aria-labelledby={`${id}-h`}>
      <div className="rail">
        <div className="rail-in">
          <b>{n}</b>
          <span>{label}</span>
        </div>
      </div>
      <div className="body">{children}</div>
    </section>
  );
}

function HeroStage() {
  return (
    <div className="stage">
      <div className="set set-desktop">
        <Shot className="s-base" priority src="deals-desktop-1440x900.webp" width={1440} height={900} alt="Kestrel CRM deals table on a desktop screen: a sidebar with Deals, Contacts, Companies, Account, API keys, Webhooks, Members and API docs, a strip of stage totals, search and filter fields, and a table of deals with stage chips." />
        <Shot className="s-over" src="deal-detail-desktop-1440x900.webp" width={1440} height={900} alt="The same screen with one deal open in a right-hand split pane showing title, amount, stage, company, contact, expected close, an activity composer and a timeline with a stage change and the record creation." />
      </div>
      <div className="set set-tablet">
        <ol className="stage-notes" aria-label="What the screens show">
          <li><b>Table</b>Stage chips, totals per stage, filters and sort, all on one screen.</li>
          <li><b>Split pane</b>Open a deal beside the table; the timeline records the stage change.</li>
          <li><b>Scroll</b>The pane slides in as you scroll this page.</li>
        </ol>
        <div className="stage-pair">
          <Shot className="s-base" src="deals-tablet-768x1024.webp" width={768} height={1024} alt="Kestrel CRM deals table on a tablet: sidebar, stage totals, search and filters, and the deal list with amounts and stage chips; the company column is cut off at the right edge." />
          <Shot className="s-over" src="deal-detail-tablet-768x1024.webp" width={768} height={1024} alt="Kestrel CRM on a tablet with a deal open full width: fields for title, amount, stage, company, contact and expected close, an activity composer and a timeline." />
        </div>
      </div>
      <div className="set set-mobile">
        <div className="stage-pair">
          <Shot className="s-base" src="deals-mobile-390x844.webp" width={390} height={844} alt="Kestrel CRM deals list on a phone: a menu button, stage totals that scroll sideways, a search field with a Filters button, and deals with their amounts." />
          <Shot className="s-over" src="deal-detail-mobile-390x844.webp" width={390} height={844} alt="Kestrel CRM on a phone with one deal open: title, amount, stage, company, contact and expected close, an activity composer and a timeline." />
        </div>
      </div>
      <p className="stage-cap"><span className="mono-label">Fig. 1</span> Real screenshots of the running app with synthetic data. Scroll: the deals table, then the same screen with a deal open in the split pane.</p>
    </div>
  );
}

export default function Page() {
  return (
    <div className="frame">
      <header className="top">
        <a href="#main" className="brand" aria-label="Hairline, top of page">Hairline<i aria-hidden="true">.</i></a>
        <nav aria-label="Sections">
          <a href="#tour">Tour</a>
          <a href="#screens">Screens</a>
          <a href="#built">Built</a>
          <a href="#verified">Verified</a>
        </nav>
        <span className="progress" aria-hidden="true" />
      </header>

      <section className="hero" aria-labelledby="hero-h">
        <p className="kicker">Kestrel CRM, inspired by Twenty. A showcase, not the app.</p>
        <div className="hero-head">
          <h1 id="hero-h">
            A CRM that stays out of your way: <em>fast tables, a command palette, an API for everything.</em>
          </h1>
          <ul className="facts" aria-label="About this site">
            <li><b>Real screens</b>Screenshots of the running app</li>
            <li><b>Synthetic data</b>No customers, no real records</li>
            <li><b>Source: private</b>Not publicly hosted</li>
          </ul>
        </div>
        <HeroStage />
      </section>

      <Sec n="02" label="The problem" id="problem">
        <Reveal>
          <h2 id="problem-h" className="h2 h2-quote">&ldquo;{config.crm.problem}&rdquo;</h2>
        </Reveal>
        <div className="pillars">
          {PILLARS.map(([t, d], i) => (
            <Reveal key={t} className="pillar" delayMs={i * 70}>
              <h3>{t}</h3>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>
      </Sec>

      <Sec n="03" label="The workflow" id="tour">
        <Reveal>
          <h2 id="tour-h" className="h2">The defining workflow, as a product tour</h2>
          <p className="lede">One sentence of workflow, five steps. The three demos below play it with small synthetic data held in this page: nothing is sent anywhere and none of it is the application.</p>
        </Reveal>
        <ol className="flow-steps" aria-label="The workflow in five steps">
          {WORKFLOW.map((w, i) => (
            <li key={w}><span>{i + 1}</span>{w}</li>
          ))}
        </ol>

        <article className="demo" aria-labelledby="demo-a">
          <header>
            <p className="mono-label">Demo A · workflow step 2</p>
            <h3 id="demo-a">Find it from the keyboard</h3>
            <p>Click inside the demo and press <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>Cmd</kbd> <kbd>K</kbd>), or use the button. Type to filter the commands, move with the arrow keys and press Enter.</p>
          </header>
          <TourLabel className="tour-label" />
          <Palette />
        </article>

        <article className="demo" aria-labelledby="demo-b">
          <header>
            <p className="mono-label">Demo B · workflow step 3</p>
            <h3 id="demo-b">Table to split pane, and move a deal with the keyboard</h3>
            <p>Switch the layout, pick a deal and move it between stages with the square-bracket keys. The pane&rsquo;s timeline records each change.</p>
          </header>
          <TourLabel className="tour-label" />
          <SplitPane />
        </article>

        <article className="demo" aria-labelledby="demo-c">
          <header>
            <p className="mono-label">Demo C · workflow steps 1, 4 and 5</p>
            <h3 id="demo-c">An API key from first call to 401</h3>
            <p>Step through creating a key, using it, revoking it and trying again. Each successful call produces one webhook delivery in the log.</p>
          </header>
          <TourLabel className="tour-label" />
          <KeyLifecycle />
        </article>
      </Sec>

      <Sec n="04" label="Real screens" id="screens">
        <Reveal>
          <h2 id="screens-h" className="h2">Real screens</h2>
          <p className="lede">Captured from the running app with its synthetic seed data, uncropped. One deal in the data is simply titled &ldquo;changed elsewhere&rdquo;.</p>
        </Reveal>
        <div className="shots-main">
          <Reveal className="shots-hero">
            <Shot src="deal-detail-desktop-1440x900.webp" width={1440} height={900} alt="Deals table with a deal open in a right-hand split pane. Left: sidebar navigation, a strip of per-stage totals, filters for status, stage, amount range, company and sort, and the deal rows with stage chips. Right: fields for title, amount, stage, company, contact and expected close; an activity composer with a type menu and a Log button; a timeline reading Moved from Lead to Qualified and Record created." caption="Desktop, 1440 by 900. The table keeps its place while the record opens beside it." />
          </Reveal>
          <Reveal className="shots-notes" delayMs={80}>
            <ol>
              <li><b>1</b>Stage totals across the top, one tile per stage.</li>
              <li><b>2</b>Filters: status, stage, amount range, company search and sort.</li>
              <li><b>3</b>Search or jump, with the Cmd K hint, sits in the sidebar.</li>
              <li><b>4</b>The pane edits fields in place and logs notes, calls and stage changes.</li>
            </ol>
          </Reveal>
        </div>
        <div className="shots-row">
          <Reveal className="shot-t">
            <Shot src="deals-tablet-768x1024.webp" width={768} height={1024} alt="Deals table on a tablet-width screen with the sidebar, stage totals, filters and deal rows; the company column is clipped at the right edge." caption="Tablet, 768 by 1024. Filters wrap to a second row." />
          </Reveal>
          <Reveal className="shot-t" delayMs={80}>
            <Shot src="deal-detail-tablet-768x1024.webp" width={768} height={1024} alt="A deal opened full width on a tablet, with its fields, activity composer and timeline." caption="Tablet. The record takes the full width." />
          </Reveal>
          <Reveal className="shot-m" delayMs={160}>
            <Shot src="deals-mobile-390x844.webp" width={390} height={844} alt="Deals list on a phone showing deal names with amounts, a search field and a Filters button." caption="Phone, 390 by 844. Table reduced to deal and amount." />
          </Reveal>
          <Reveal className="shot-m" delayMs={240}>
            <Shot src="deal-detail-mobile-390x844.webp" width={390} height={844} alt="A deal opened on a phone with its fields, activity composer and timeline." caption="Phone. Same record, one column." />
          </Reveal>
        </div>
      </Sec>

      <Sec n="05" label="How it is built" id="built">
        <Reveal>
          <h2 id="built-h" className="h2">One app, one database, one worker</h2>
          <p className="lede">Browsers and API clients use the same versioned API. Webhooks never leave in the request: they are written to an outbox in the same transaction and a worker delivers them.</p>
        </Reveal>
        <Diagram />
        <h3 className="h3-label">Stack</h3>
        <ul className="stack">
          {config.stack.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <h3 className="h3-label">What is implemented</h3>
        <ul className="ticks">
          {config.implemented.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </Sec>

      <Sec n="06" label="What was verified" id="verified">
        <Reveal>
          <h2 id="verified-h" className="h2">Verified on a fresh clone</h2>
          <p className="lede">The CRM&rsquo;s own gate passed at commit 92590dd. These are its recorded counts, copied rather than recomputed for this site.</p>
        </Reveal>
        <dl className="tally">
          {TALLY.map(([n, t, d], i) => (
            <Reveal key={t} className="tally-cell" delayMs={i * 70}>
              <dt>{t}</dt>
              <dd className="tally-n">{n}</dd>
              <dd className="tally-d">{d}</dd>
            </Reveal>
          ))}
        </dl>
        <div className="verified-cols">
          <div>
            <h3 className="h3-label">Performance, 10,000 contacts</h3>
            <p>{config.verified[1].value}. Local hardware, not a capacity claim.</p>
            <h3 className="h3-label">Dependency audit</h3>
            <p>{config.verified[2].value}.</p>
          </div>
          <div>
            <h3 className="h3-label">Also in the gate</h3>
            <ul className="ticks">
              {GATE_ALSO.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>
      </Sec>

      <Sec n="07" label="Honest limits" id="limits">
        <Reveal>
          <h2 id="limits-h" className="h2">What it does not do</h2>
        </Reveal>
        <ul className="limits">
          {[...config.limits, ...MORE_LIMITS, 'This page: the demos are illustrative, run on synthetic data in the browser and are not connected to the app; the screenshots are the only real output shown.'].map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </Sec>

      <Sec n="08" label="Links" id="links">
        <h2 id="links-h" className="h2">Where to go next</h2>
        <LinkRow config={config} className="links" linkClassName="link" />
        <p className="fine">Kestrel CRM is an original implementation inspired by Twenty. It is not affiliated with or endorsed by Twenty.</p>
      </Sec>
    </div>
  );
}
