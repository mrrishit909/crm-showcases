import { LinkRow, Reveal } from '@showcase/kit';
import { Built } from '../components/Built';
import { Hero } from '../components/Hero';
import { Screens } from '../components/Screens';
import { Tour } from '../components/Tour';
import { config } from '../site.config';

const PRESSURES = [
  { n: '01', t: 'Fair', d: 'Prioritized rules pick the team, then round robin picks an eligible active rep. Under concurrency each team is locked, so the split stays exact: its recorded live check put 9 leads over two reps as 5 and 4.' },
  { n: '02', t: 'Scoped', d: 'Each action is granted at own, team or workspace scope, and sensitive capabilities (export, reassign, routing, access, audit) are separate all-or-nothing switches. One evaluator answers for lists, details, writes, exports and bulk actions.' },
  { n: '03', t: 'Explainable', d: 'Every routing decision is stored append-only with its rule and reason. Permission changes are audited, nobody can grant more than they hold, and the last owner cannot be removed.' },
];
const RECORD: { k: string; v: string; flag?: boolean }[] = [
  { k: 'Fresh-clone gate', v: 'Passed at commit 9522ef0: lint, typecheck, unit, integration 31, build, e2e 15, backup and restore (9 constraints, 5 triggers, 3 data invariants), access and routing recheck, container start, live check 15, restart persistence.' },
  { k: 'Concurrency', v: '30 concurrent leads over two teams split exactly 15 and 15; 9 concurrent leads in the browser journey split 3, 3, 3; 5 concurrent converts produced one conversion.' },
  { k: 'Access journey', v: 'Owner, manager, agent and teammate in separate browser contexts, plus direct API calls answered 404 and 403 as shown in the tour.' },
  { k: 'Dependency audit', v: 'npm audit --omit=dev reported 0 vulnerabilities for the production tree.' },
  { k: 'Full-tree audit', v: 'Blocked, informational: 9 findings (2 moderate, 7 high) in dev tooling, documented.', flag: true },
  { k: 'Performance', v: 'Not run. This project had no performance harness.', flag: true },
];
const MORE_LIMITS = [
  'A record has one owner and one team (the owner\'s team at assignment); a person in several teams stamps the first.',
  'Accounts are operator-managed and there is no email flow. Chromium only; accessibility is automated (axe) plus keyboard-reachable controls, with no manual screen-reader pass.',
];

export default function Page() {
  return (
    <>
      <Hero />

      <section className="sec" id="problem" aria-labelledby="h-problem">
        <div className="wrap">
          <Reveal>
            <p className="idx mono">01 / The problem</p>
            <h2 id="h-problem" className="big">{config.crm.problem}</h2>
          </Reveal>
          <ol className="pressures">
            {PRESSURES.map((p, i) => (
              <Reveal as="li" key={p.n} delayMs={i * 90}>
                <span className="mono pn">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec tint" id="tour" aria-labelledby="h-tour">
        <div className="wrap">
          <Reveal>
            <p className="idx mono">02 / The defining workflow, as a tour</p>
            <h2 id="h-tour">Route leads, then check who can see them</h2>
            <p className="sec-lede">{config.crm.workflow}</p>
          </Reveal>
          <Tour />
        </div>
      </section>

      <section className="sec" id="screens" aria-labelledby="h-screens">
        <div className="wrap">
          <Reveal>
            <p className="idx mono">03 / Real screens</p>
            <h2 id="h-screens">The running application</h2>
            <p className="sec-lede">Plain, dense, and readable on a phone. These are screenshots, not mock-ups.</p>
          </Reveal>
          <Screens />
        </div>
      </section>

      <section className="sec tint" id="built" aria-labelledby="h-built">
        <div className="wrap">
          <Reveal>
            <p className="idx mono">04 / How it is built</p>
            <h2 id="h-built">One decision-maker, backed by the database</h2>
            <p className="sec-lede">A request travels left to right. Access is decided in one place, and the rules that must never break are also enforced where raw SQL cannot go around them.</p>
          </Reveal>
          <Built />
        </div>
      </section>

      <section className="sec dark" id="verified" aria-labelledby="h-verified">
        <div className="wrap">
          <Reveal>
            <p className="idx mono">05 / What was verified</p>
            <h2 id="h-verified">The record, including what did not pass</h2>
            <p className="sec-lede">From the application&apos;s own review packet: 20 checks passed, none failed, one is blocked and one was not run.</p>
          </Reveal>
          <dl className="ledger">
            {RECORD.map((r) => (
              <Reveal as="div" key={r.k} className={r.flag ? 'flag' : undefined}>
                <dt className="mono">{r.k}</dt>
                <dd>{r.v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec" id="limits" aria-labelledby="h-limits">
        <div className="wrap limits">
          <Reveal>
            <p className="idx mono">06 / Honest limits</p>
            <h2 id="h-limits">What it does not do</h2>
          </Reveal>
          <ul>
            {[...config.limits, ...MORE_LIMITS].map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </section>

      <footer className="sec foot" aria-labelledby="h-links">
        <div className="wrap">
          <h2 id="h-links" className="mono">Links</h2>
          <LinkRow config={config} className="links" linkClassName="lnk" />
          <p className="fine">Keystone is an original implementation inspired by {config.crm.inspiredBy} and is not affiliated with it. Everything interactive on this page uses synthetic data in your browser and talks to no server.</p>
        </div>
      </footer>
    </>
  );
}
