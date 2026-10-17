import type { ReactNode } from 'react';
import { LinkRow, Reveal, Shot, asset } from '@showcase/kit';
import { config } from '../site.config';
import { Canopy } from '../components/Canopy';
import { OrgExplorer } from '../components/OrgExplorer';
import { CampaignPlayer } from '../components/CampaignPlayer';
import { ArchDiagram } from '../components/ArchDiagram';

const shot = 'mt-0 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-line [&_figcaption]:mt-3 [&_figcaption]:text-sm [&_figcaption]:leading-snug [&_figcaption]:text-muted';

function H2({ n, children }: { n: string; children: ReactNode }) {
  return (
    <h2 className="display mb-8 flex flex-col gap-2 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
      <span className="font-mono text-sm font-medium tracking-widest text-amber">{n}</span>
      {children}
    </h2>
  );
}
const Section = ({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) => (
  <section id={id} className={`mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-8 sm:py-24 ${className}`}>{children}</section>
);

const PROMISES = [
  { h: 'Each team sees its own leads.', p: 'A lead you cannot see does not exist for you: not in lists, not on a detail page, not in a segment, a campaign, a task or a rollup.' },
  { h: 'Managers see the teams below them.', p: 'Unless a department in between is restricted. A restricted department hides itself and everything under it from the departments above; its own members still see it.' },
  { h: 'Campaigns stop when someone says stop.', p: 'Consent is re-read before every send, so an unsubscribe that lands after enrollment still prevents the email. Jobs survive restarts and retry with backoff.' },
];

const SHOTS: { src: string; w: number; h: number; alt: string; cap: string }[] = [
  { src: 'leads-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Leads table for the demo CEO: eleven leads across Cedar Group, Sales, Sales AMER and Sales EMEA with owner, status and email consent columns.', cap: 'Leads, as the demo CEO sees them: 11 leads across four departments, names in several scripts (Chen Wei 陈伟), and an email consent column that reads Granted, None or Withdrawn. The twelfth lead belongs to the restricted Legal department and is not listed.' },
  { src: 'lead-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Lead detail for Zoë Kowalski with details, email consent history, campaign membership and ownership history.', cap: 'One lead: owner, department, language, time zone, the consent history that decides whether an email may be sent, the campaign she is enrolled in (Trade fair welcome, step 1) and the append-only ownership history.' },
  { src: 'campaign-desktop-1440x900.webp', w: 1440, h: 1392, alt: 'Campaign page for Trade fair welcome: summary, four frozen steps and the four enrolled people with their step history.', cap: 'The seeded campaign Trade fair welcome: wait, email, wait until 09:00 in the lead’s time zone, follow-up task. Four people are enrolled, so the steps are frozen. Every person shows their step history (here: step 1 queued).' },
  { src: 'segments-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Segments list with one segment, EMEA trade fair contacts, matching 6 leads of which 4 can be emailed.', cap: 'Segment EMEA trade fair contacts: 6 leads match, 4 can be emailed. The difference is the people without consent or who withdrew it, counted rather than silently dropped.' },
  { src: 'jobs-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Jobs page showing four queued jobs for Trade fair welcome, none running, succeeded, cancelled or dead.', cap: 'The durable queue behind the campaigns: 4 queued, none due yet, attempts 0 of 5 each. Captured before the worker ran the first step, so nothing has succeeded or failed yet.' },
  { src: 'dashboard-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Dashboard with counters and a department rollup table.', cap: 'Dashboard for the demo CEO: 11 leads visible, 4 queued campaign steps, and a rollup of own leads against leads with sub-departments. The page says one other department exists that this person cannot see.' },
  { src: 'tasks-desktop-1440x900.webp', w: 1440, h: 900, alt: 'Follow-ups page showing the empty state: No follow-ups.', cap: 'Follow-ups is empty in this capture because no campaign had reached its task step yet. The empty state is the app’s real one.' },
];

export default function Page() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/90 backdrop-blur">
        <nav aria-label="Sections" className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-8">
          <a href="#top" className="display flex min-h-11 items-center gap-2 text-lg font-bold">
            <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="#4cc9a7" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="5" r="2.2" /><circle cx="5" cy="19" r="2.2" /><circle cx="19" cy="19" r="2.2" strokeDasharray="2.5 2.5" stroke="#f2b705" /><path d="M12 7.2V12M12 12L6 17M12 12l6 5" /></svg>
            Canopy Grove
          </a>
          <ul className="flex items-center gap-1 text-sm font-semibold">
            {[['Problem', '#problem'], ['Tour', '#tour'], ['Screens', '#screens'], ['Built', '#built'], ['Verified', '#verified'], ['Limits', '#limits']].map(([l, h], k) => (
              <li key={h} className={k > 1 ? 'hidden md:block' : ''}><a href={h} className="inline-flex min-h-11 items-center rounded-full px-3 text-muted hover:bg-surface hover:text-ink">{l}</a></li>
            ))}
          </ul>
        </nav>
      </header>

      <div id="top" className="relative overflow-hidden">
        <Canopy />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-4 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
          <div>
            <p className="font-mono text-sm tracking-widest text-amber">PRODUCT TOUR OF CANOPY, INSPIRED BY WUKONG CRM</p>
            <h1 className="display mt-4 text-6xl font-extrabold leading-[0.95] sm:text-7xl lg:text-[5.5rem]">Canopy<br /><span className="text-mint">Grove</span></h1>
            <p className="mt-6 max-w-[34ch] text-xl leading-snug text-ink/90 sm:text-2xl">{config.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#org" className="inline-flex min-h-12 items-center rounded-full bg-amber px-6 font-semibold text-bg hover:brightness-110">Open the org tree</a>
              <a href="#campaign" className="inline-flex min-h-12 items-center rounded-full border border-mint px-6 font-semibold text-mint hover:bg-mint hover:text-bg">Run a campaign</a>
            </div>
          </div>
          <div className="relative lg:-mr-10">
            <div aria-hidden className="absolute -inset-3 hidden translate-x-3 translate-y-3 rounded-[28px] border border-dashed border-amber/70 lg:block" />
            <Shot src="org-desktop-1440x900.webp" width={1440} height={900} priority alt="The Canopy org chart page for the demo CEO: Cedar Group, Sales, Sales AMER and Sales EMEA with their members, and the line 1 other department(s) exist that you cannot see." caption="Real capture of the app: the Org chart as the demo CEO sees it. Legal is a restricted department, so it is not drawn; the page only says that one other department exists." className="relative [&_img]:h-auto [&_img]:w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-line [&_img]:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] [&_figcaption]:mt-4 [&_figcaption]:px-4 [&_figcaption]:text-sm [&_figcaption]:text-muted" />
          </div>
        </div>
      </div>

      <div className="border-y border-line bg-surface/60">
        <ul className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-5 px-4 py-7 sm:px-8 lg:grid-cols-4">
          {[['5', 'failed attempts, then a dead letter a manager can retry'], ['30 s to 1 h', 'backoff between attempts: 30 s, 2 min, 10 min, 1 h'], ['35', 'integration tests on a real PostgreSQL, including visibility and lease takeover'], ['16', 'end-to-end tests with the real worker and an SMTP sink']].map(([a, b]) => (
            <li key={a}><p className="display text-3xl font-bold text-amber sm:text-4xl">{a}</p><p className="mt-1 text-sm text-muted">{b}</p></li>
          ))}
        </ul>
      </div>

      <Section id="problem">
        <H2 n="01 / THE PROBLEM">Three promises,<br />one org chart.</H2>
        <p className="mb-12 max-w-3xl text-xl text-ink/90">{config.crm.problem}</p>
        <ol className="space-y-5">
          {PROMISES.map((x, i) => (
            <li key={x.h} style={{ ['--i' as string]: i }} className="lg:ml-[calc(var(--i)*4.5rem)]">
              <Reveal delayMs={i * 80} className="relative rounded-3xl border border-line bg-surface p-6 sm:p-8 lg:grid lg:grid-cols-[4.5rem_1fr] lg:gap-6">
                <span aria-hidden className="display text-6xl font-extrabold leading-none text-amber/90">{i + 1}</span>
                <div>
                  <h3 className="display text-2xl font-semibold sm:text-3xl">{x.h}</h3>
                  <p className="mt-2 max-w-2xl text-muted">{x.p}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="tour" className="!pt-8">
        <H2 n="02 / THE WORKFLOW, AS A TOUR">Try the two hard parts.</H2>
        <p className="mb-4 max-w-3xl text-xl text-ink/90">{config.crm.workflow}</p>
        <p className="mb-12 max-w-3xl text-muted">Both panels below are product tours: small, scripted models of the rules the app documents, running in this page on synthetic data. They are not the application and send nothing anywhere.</p>

        <h3 id="org" className="display mb-2 text-2xl font-semibold sm:text-3xl">A. Who may see which lead</h3>
        <p className="mb-5 max-w-3xl text-muted">Pick a person, then click a department. The same single rule answers every question: the owner sees all; a member sees their own department; a manager also sees the departments below theirs unless one in between is restricted. Try restricting Sales.</p>
        <OrgExplorer />

        <h3 id="campaign" className="display mb-2 mt-20 text-2xl font-semibold sm:text-3xl">B. A campaign that stops when someone says stop</h3>
        <p className="mb-5 max-w-3xl text-muted">Enroll, wait, check a condition, send an email, create a task, finish. Each button is the next real event in the sequence, so you can watch an unsubscribe cancel a queued send, five failures end in a dead letter, and a worker crash hand its job to another worker.</p>
        <CampaignPlayer />
      </Section>

      <Section id="screens">
        <H2 n="03 / THE REAL SCREENS">What the app looks like.</H2>
        <p className="mb-10 max-w-3xl text-muted">Every image on this page is a real capture of Canopy running locally with synthetic data (a seeded company called Cedar Group), signed in as the demo CEO. The app&rsquo;s own end-to-end tests create rows with names such as Journey&hellip; or Cleo&hellip;; none of the captures below contain any, and none was cropped to hide anything. The Legal lead used in the tour above is a name invented for this page.</p>
        <div className="gap-6 lg:columns-2 lg:gap-8">
          {SHOTS.map((s) => (
            <Reveal key={s.src} className="mb-8 break-inside-avoid">
              <Shot src={s.src} width={s.w} height={s.h} alt={s.alt} caption={s.cap} className={shot} />
              <a href={asset(`/shots/${s.src}`)} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-mint underline underline-offset-4 hover:text-ink">Open full size ({s.w} by {s.h})</a>
            </Reveal>
          ))}
        </div>

        <h3 className="display mb-6 mt-16 text-2xl font-semibold sm:text-3xl">The same app at tablet and phone width</h3>
        <div className="grid grid-cols-2 items-start gap-5 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <Reveal className="col-span-2 lg:col-span-1">
            <Shot src="org-tablet-768x1024.webp" width={768} height={1024} alt="The org chart at 768 pixels wide with the navigation sidebar open beside the chart." caption="Org chart at 768 px: the sidebar stays open and the department cards fill the rest." className={shot} />
          </Reveal>
          <Reveal delayMs={60}><Shot src="dashboard-mobile-390x844.webp" width={390} height={844} alt="The dashboard at 390 pixels wide with counters stacked in one column." caption="Dashboard at 390 px: counters stack, the rollup table keeps both columns." className={shot} /></Reveal>
          <Reveal delayMs={120}><Shot src="leads-mobile-390x844.webp" width={390} height={844} alt="The leads list at 390 pixels wide with stacked filters and a table wider than the screen." caption="Leads at 390 px: filters stack; the table is wider than the screen and the Department column runs off the edge in this capture." className={shot} /></Reveal>
          <Reveal delayMs={180}><Shot src="lead-mobile-390x844.webp" width={390} height={844} alt="A lead detail at 390 pixels wide." caption="A lead at 390 px: details, consent history and ownership history in one column." className={shot} /></Reveal>
        </div>
      </Section>

      <Section id="built">
        <H2 n="04 / HOW IT IS BUILT">The web app asks.<br />The worker acts.</H2>
        <div className="rounded-3xl border border-line bg-surface p-5 sm:p-8"><ArchDiagram /></div>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <ol className="space-y-4">
            {[
              ['Visibility is computed in PostgreSQL.', 'Recursive queries over the chart on every request: the same rule the first tour models in a dozen lines.'],
              ['Every step of every enrollment is a durable job.', 'Written in the same transaction as the change that needs it and deduplicated by enrollment and step.'],
              ['A separate worker claims due jobs.', 'FOR UPDATE SKIP LOCKED plus a lease: a crashed worker’s lease expires and another takes over.'],
              ['Before every email the worker re-reads everything.', 'Enrollment, campaign, consent and the suppression list. Delivery is at-least-once, and the app documents the one window it cannot close.'],
            ].map(([a, b], i) => (
              <li key={a} className="grid grid-cols-[2rem_1fr] gap-3"><span aria-hidden className="display text-2xl font-bold text-mint">{i + 1}</span><p><b>{a}</b> <span className="text-muted">{b}</span></p></li>
            ))}
          </ol>
          <div>
            <h3 className="display text-xl font-semibold">Stack</h3>
            <ul className="mt-3 flex flex-wrap gap-2">{config.stack.map((s) => <li key={s} className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm">{s}</li>)}</ul>
            <h3 className="display mt-8 text-xl font-semibold">Implemented</h3>
            <ul className="mt-3 space-y-2 text-muted">{config.implemented.map((s) => <li key={s} className="border-l-2 border-mint pl-4">{s}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section id="verified">
        <H2 n="05 / WHAT WAS VERIFIED">Checked, and where.</H2>
        <div className="grid gap-5 lg:grid-cols-2">
          {config.verified.map((v) => {
            const [lead, ...rest] = v.value.split(': ');
            const split = rest.length > 0 && lead.length < 40;
            return (
              <section key={v.label} className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
                <h3 className="display text-xl font-semibold text-mint">{v.label}</h3>
                {split ? <p className="display mt-3 text-2xl font-semibold">{lead}</p> : null}
                <p className="mt-3 text-muted">{split ? rest.join(': ') : v.value}</p>
              </section>
            );
          })}
          <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 lg:col-span-2">
            <h3 className="display text-xl font-semibold text-mint">The whole gate, as recorded</h3>
            <p className="mt-3 text-muted">20 passed, 0 failed, 1 blocked (the informational audit of the full dependency tree, dev tooling included) and 1 not run (a performance harness: the project did not require one). Restart persistence was checked with the worker and the web app restarted while steps were queued: one email and one task each, nothing sent twice. The live check ran a real campaign through a local mail catcher.</p>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {['lint', 'typecheck', 'unit tests (7)', 'integration tests (35)', 'production build', 'end-to-end tests (16)', 'backup and restore', 'production dependency audit', 'containers start healthy', 'live black-box check', 'restart persistence'].map((c) => (
                <li key={c} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-mint/50 px-3 text-mint"><span aria-hidden>&#10003;</span><span className="text-ink">{c}</span><span className="sr-only">passed</span></li>
              ))}
            </ul>
          </section>
        </div>
      </Section>

      <Section id="limits">
        <H2 n="06 / HONEST LIMITS">What it does not do.</H2>
        <ul className="grid gap-4 md:grid-cols-2">
          {[...config.limits, 'Accounts are operator-managed, Chromium was the only browser tested, and accessibility was checked with automated tooling plus keyboard reachability, not a manual screen-reader pass.', 'The tours on this page are scripted models of the documented rules. The virtual clock does not wait, and the numbers in them are illustrative except where a screenshot shows the real ones.'].map((l) => (
            <li key={l} className="rounded-2xl border border-line bg-surface p-5 text-muted"><span aria-hidden className="mr-2 text-amber">&#9670;</span>{l}</li>
          ))}
        </ul>
      </Section>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-8">
          <h2 className="display text-3xl font-bold">Links</h2>
          <LinkRow config={config} className="mt-5 space-y-3 text-muted" linkClassName="inline-flex min-h-11 items-center text-mint underline underline-offset-4 hover:text-ink" />
          <p className="mt-10 max-w-3xl text-sm text-muted">Canopy is an original implementation, inspired by WuKong CRM and not affiliated with it. All names, addresses and numbers on this page are synthetic or taken from the project&rsquo;s own verification record.</p>
        </div>
      </footer>
    </>
  );
}
