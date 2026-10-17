import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { config } from '../site.config';
import { Tour } from '../components/Tour';
import { OfflineDemo } from '../components/OfflineDemo';
import { DeletionDemo } from '../components/DeletionDemo';

function Head({ folio, id, title, children }: { folio: string; id: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="k-head">
      <p className="k-folio">{folio}</p>
      <h2 id={id} className="k-h2">{title}</h2>
      {children ? <p className="k-lede">{children}</p> : null}
    </header>
  );
}

const ledger: [string, string][] = [
  ['Unit tests', '7'],
  ['Integration tests, on a real PostgreSQL', '29'],
  ['End-to-end tests, in Chromium', '18'],
  ['Security recheck assertions', '21'],
  ['Black-box checks on the running container', '13'],
];

export default function Page() {
  return (
    <div id="top">
      <section className="k-hero k-wrap" aria-labelledby="hero-h">
        <div className="k-hero-text">
          <p className="k-eyebrow">A private personal CRM, inspired by Monica</p>
          <h1 id="hero-h" className="k-h1">
            Kin <span className="k-flourish">Journal<svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11C40 3 70 15 110 8s70 6 110-1 55 5 77 2" /></svg></span>
          </h1>
          <p className="k-sentence">Kin is a private place to keep track of the people in your life, the dates that matter and a journal about them, without it being shared, tracked or locked into a vendor.</p>
          <ul className="k-tags" aria-label="At a glance">
            <li>One owner, one private workspace</li>
            <li>Not end-to-end encrypted</li>
            <li>Source: private</li>
          </ul>
          <p className="k-sticky" aria-hidden="true">
            <span>Next in 3 days</span>
            Mara&apos;s birthday <i>(synthetic data)</i>
          </p>
        </div>
        <div className="k-hero-shots">
          <Shot
            className="k-frame k-tape k-hero-main"
            src="home-desktop-1440x900.webp"
            alt="The Kin home screen with synthetic data: Hello, Olivia; Coming up lists Mara Quinn's birthday in 3 days; Follow-ups; Time to reconnect lists days since each person was last contacted; Recent interactions; and the latest journal entries."
            caption="Home, with synthetic data: what needs attention today."
            width={1440}
            height={900}
          />
          <Shot
            className="k-frame k-hero-phone"
            src="home-mobile-390x844.webp"
            alt="The same Kin home screen on a phone: Coming up shows Mara Quinn's birthday in 3 days, then Follow-ups and Time to reconnect."
            caption="The same screen on a phone."
            width={390}
            height={844}
          />
        </div>
      </section>

      <section className="k-section k-wrap" aria-labelledby="problem-h">
        <Head folio="Page one" id="problem-h" title="Some things should stay between you and the page" />
        <div className="k-problem">
          <p className="k-big">{config.crm.problem}</p>
          <div className="k-cards">
            <Reveal className="k-note k-paper" style={{ ['--tilt' as string]: '-1.6deg' }}>
              <h3>Not shared</h3>
              <p>Single owner per private workspace. No sharing, no teammates. Another account sees nothing of yours: not in lists, search or export.</p>
            </Reveal>
            <Reveal className="k-note k-paper" delayMs={90} style={{ ['--tilt' as string]: '1.2deg' }}>
              <h3>Not locked in</h3>
              <p>A complete export is one download away, and deleting your account removes everything in a single transaction.</p>
            </Reveal>
            <Reveal className="k-note k-paper" delayMs={180} style={{ ['--tilt' as string]: '-0.7deg' }}>
              <h3>Honest about privacy</h3>
              <p>Not end-to-end encrypted. A database administrator can read the data, and offline drafts are readable by anyone with the browser profile.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="workflow" className="k-section k-wrap" aria-labelledby="workflow-h">
        <Head folio="Page two" id="workflow-h" title="One afternoon with Kin">
          {config.crm.workflow}
        </Head>
        <Tour />
      </section>

      <section id="offline" className="k-section k-wrap" aria-labelledby="offline-h">
        <Head folio="Page three" id="offline-h" title="Write offline. Nothing gets overwritten.">
          Type, go offline, save, and let another device change the same entry. When you reconnect, the stale save is refused and you choose what survives.
        </Head>
        <OfflineDemo />
      </section>

      <section id="deletion" className="k-section k-wrap" aria-labelledby="deletion-h">
        <Head folio="Page four" id="deletion-h" title="Deleting a person is a clear promise">
          Deleting a person removes what is about them. What you wrote stays, because it is your journal.
        </Head>
        <DeletionDemo />
      </section>

      <section id="screens" className="k-section k-wrap" aria-labelledby="screens-h">
        <Head folio="Page five" id="screens-h" title="The real thing, pinned up">
          Screenshots of the running app at three sizes. The data is synthetic; a few auto-generated-looking names are left exactly as captured.
        </Head>
        <div className="k-board">
          <Reveal className="k-pin k-pin-wide" style={{ ['--tilt' as string]: '-0.6deg' }}>
            <Shot
              className="k-frame k-tape"
              src="people-desktop-1440x900.webp"
              alt="The People screen at desktop width: nine synthetic people shown as cards (Lena Okoye, Ines Quinn, Mara Quinn, Theo Quinn, Dev Raman, Priya Raman, Jonas Weber, Sam and one with a generated name), each with a last-connected date and tags. A search box and an All tags filter sit above, and an Add person button at the top right."
              caption="People at 1440 pixels: search by name, company or email, filter by tag, and see when you last connected."
              width={1440}
              height={900}
            />
          </Reveal>
          <Reveal className="k-pin k-pin-tall" delayMs={80} style={{ ['--tilt' as string]: '1deg' }}>
            <Shot
              className="k-frame"
              src="people-tablet-768x1024.webp"
              alt="The People screen at tablet width: the same nine people in two columns beside the sidebar, with the Add person button under the title."
              caption="The same screen at 768 pixels: two columns, the sidebar kept."
              width={768}
              height={1024}
            />
          </Reveal>
          <Reveal className="k-pin k-pin-tall" delayMs={160} style={{ ['--tilt' as string]: '-1.2deg' }}>
            <Shot
              className="k-frame"
              src="journal-editor-tablet-768x1024.webp"
              alt="The New journal entry form at tablet width: the opt-in draft checkbox, Title, Date, a tall Entry box, People mentioned checkboxes wrapping onto three lines and a Save entry button."
              caption="The journal editor at 768 pixels, with the opt-in draft checkbox on top."
              width={768}
              height={1024}
            />
          </Reveal>
          <Reveal className="k-pin k-pin-phone" delayMs={240} style={{ ['--tilt' as string]: '1.6deg' }}>
            <Shot
              className="k-frame"
              src="home-mobile-390x844.webp"
              alt="Kin home on a phone, under a menu button: Hello, Olivia, then Coming up, Follow-ups with an overdue reminder shown in red, Time to reconnect and the start of Recent interactions."
              caption="Home at 390 pixels: one column, menu behind the button. An overdue follow-up is flagged in red."
              width={390}
              height={844}
            />
          </Reveal>
        </div>
      </section>

      <section id="built" className="k-section k-wrap" aria-labelledby="built-h">
        <Head folio="Page six" id="built-h" title="How it is built">
          A small web app and one database. Drafts are the only thing that ever lives in the browser.
        </Head>
        <ol className="k-arch" aria-label="Architecture, from the browser to the database">
          <li className="k-paper">
            <h3>Browser</h3>
            <p>Next.js 16 and React 19 screens. An opt-in journal draft in IndexedDB, off by default and purged on sign-out.</p>
          </li>
          <li className="k-paper">
            <h3>REST API</h3>
            <p>Session-authenticated routes under <code>/api/v1</code>. Edits carry an expected version. Cookie writes need a same-origin check.</p>
          </li>
          <li className="k-paper">
            <h3>Sessions</h3>
            <p>NextAuth v4 with JWT cookies, and sessions re-read from the database, so revoked access ends on the next request.</p>
          </li>
          <li className="k-paper">
            <h3>PostgreSQL 16</h3>
            <p>Prisma 7 and checked-in migrations, with a least-privilege runtime role. There is no worker process.</p>
          </li>
        </ol>
        <ul className="k-stack" aria-label="Stack">
          {config.stack.map((x) => <li key={x}>{x}</li>)}
        </ul>
        <h3 className="k-h3 k-impl-h">What is implemented</h3>
        <ul className="k-impl">
          {config.implemented.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>

      <section id="verified" className="k-section k-wrap" aria-labelledby="verified-h">
        <Head folio="Page seven" id="verified-h" title="What was checked, and what was not">
          From the CRM&apos;s own review packet: the fresh-clone gate passed at commit ebea772, and the counts below are its test results.
        </Head>
        <div className="k-ver-grid">
          <dl className="k-ledger">
            {ledger.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="k-paper k-honest">
            <h3 className="k-h3">Notes the review kept in</h3>
            <ul>
              <li>{config.verified[1].value}.</li>
              <li>The first gate run was stopped at lint (three errors in end-to-end specs), fixed, and the whole gate rerun from scratch.</li>
              <li>One real defect was found and fixed: the drafts checkbox was rendered disabled and never enabled after hydration.</li>
              <li>Chromium only. Accessibility was checked with automated axe plus keyboard-reachable controls, with no manual screen-reader pass.</li>
              <li>Performance was not a requirement for this project and was not measured.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="limits" className="k-section k-wrap" aria-labelledby="limits-h">
        <Head folio="Page eight" id="limits-h" title="What Kin is not" />
        <ul className="k-limits">
          {config.limits.map((x) => <li key={x} className="k-paper">{x}</li>)}
        </ul>
        <p className="k-boundary"><strong>Accounts</strong> are operator-managed from the command line; there is no email recovery.</p>
      </section>

      <footer className="k-foot k-wrap" aria-labelledby="links-h">
        <h2 id="links-h" className="k-h2 k-h2-small">Keep reading</h2>
        <LinkRow config={config} className="k-links" linkClassName="k-link" />
        <p className="k-small">Kin is an original implementation, inspired by Monica and not affiliated with it. This site is a static showcase with screenshots and labelled illustrations; it is not the application.</p>
      </footer>
    </div>
  );
}
