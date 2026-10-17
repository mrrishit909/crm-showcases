import type { ReactNode } from 'react';
import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { config } from '../site.config';
import { InvoiceBuilder } from '../components/InvoiceBuilder';
import { PaymentTimeline } from '../components/PaymentTimeline';
import { CashToggle } from '../components/CashToggle';
import { ScreenGallery } from '../components/ScreenGallery';

function Sec({ id, n, label, title, children }: { id: string; n: string; label: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="sec" aria-labelledby={`${id}-h`}>
      <div className="rail" aria-hidden="true"><div className="rail-in"><span className="num">{n}</span><span className="lab">{label}</span></div></div>
      <div className="body">
        <Reveal as="div" className="sec-head"><h2 id={`${id}-h`}>{title}</h2></Reveal>
        {children}
      </div>
    </section>
  );
}

const NEVER = [
  { h: 'Numbers never repeat', p: 'Invoice numbers (INV-2026-00001 style) come from a counter row locked inside the issuing transaction. The integration suite issued 20 at once and got 20 distinct, gapless numbers.' },
  { h: 'Issued documents never change', p: 'Issuing writes an append-only snapshot of client, lines, rates and totals. Database triggers refuse edits and deletes, and the PDF is drawn from the snapshot, so a later client rename cannot rewrite history.' },
  { h: 'A payment never counts twice', p: 'Payments need an Idempotency-Key, run under a row lock, and hit a database rule against overpayment. They are never deleted: an owner reverses one and the who, when and why stay.' },
];

const FLOW = [
  { t: 'Browser', d: 'Next.js 16 and React 19, styled with Tailwind 3. The invoice editor imports the same money module as the server, so the live total equals the stored one.', tag: 'shared money module' },
  { t: 'REST API', d: 'Session-authenticated routes under /api/v1 (clients, invoices, payments, expenses, periods, dashboard). Cookie writes need a same-origin check. NextAuth v4 with JWT, re-reading the database each request.', tag: 'sessions re-read from the database' },
  { t: 'Services', d: 'Invoices, payments, expenses, periods and the dashboard in one service layer. Integer cents everywhere, rounded half up once per figure. PDFKit draws the PDF; email goes through SMTP and is off until configured.', tag: 'integer cents, BigInt' },
  { t: 'PostgreSQL 16', d: 'Prisma 7 on PostgreSQL 16. The rules that matter also live in the database: locked numbering counter, append-only snapshots, a no-overpayment constraint trigger, closed-period guards.', tag: 'triggers as the backstop' },
];

export default function Page() {
  const stamps = [
    { n: '7', l: 'unit tests', s: 'money arithmetic' },
    { n: '39', l: 'integration tests', s: 'real PostgreSQL' },
    { n: '16', l: 'end-to-end tests', s: 'production build' },
  ];
  return (
    <>
      <header className="mast">
        <a className="brand" href="#top"><span className="mark" aria-hidden="true" />Ledgerleaf Press</a>
        <nav aria-label="Sections">
          <ul>
            <li><a href="#tour">Tour</a></li>
            <li><a href="#screens">Screens</a></li>
            <li><a href="#built">Built</a></li>
            <li><a href="#verified">Verified</a></li>
            <li><a href="#limits">Limits</a></li>
          </ul>
        </nav>
      </header>

      <div id="top" className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A showcase of {config.crm.appName}, inspired by {config.crm.inspiredBy}</p>
          <h1>Invoice a client, record what actually arrived, and <em>see the difference.</em></h1>
          <p className="lede">{config.crm.appName} is a small-studio invoicing and cash app. This page shows real screens from it and a product tour you can operate. The app itself is not hosted.</p>
          <p className="hero-actions"><a className="btn solid" href="#tour">Try the tour</a><a className="btn ghost" href="#screens">See the real screens</a></p>
        </div>
        <div className="hero-figs">
          <Shot
            className="hero-shot hs-wide"
            src="invoice-desktop-1440x900.webp"
            width={1440}
            height={900}
            priority
            alt="The real Ledgerleaf invoice screen for INV-2026-00002, Juniper Health, status Partially paid. Total $2,164.86, paid $1,000.00, balance $1,164.86. Two lines, a 5% discount of minus $105.50, 8% tax of $160.36, and one $1,000.00 card payment dated Oct 12 with a Reverse button."
            caption="Real capture of the running app, synthetic data. A partly paid invoice: the total, what was paid and what is left are three different numbers."
          />
          <Shot
            className="hero-shot hs-narrow"
            src="invoice-mobile-390x844.webp"
            width={390}
            height={984}
            alt="The same real invoice screen in its phone layout: INV-2026-00002, Juniper Health, Partially paid, total $2,164.86, paid $1,000.00, balance $1,164.86, with the two lines, discount, tax and the $1,000.00 card payment."
            caption="Real capture of the running app at phone width, synthetic data: the total, what was paid and what is left are three different numbers."
          />
        </div>
      </div>

      <Reveal as="div" className="equation">
        <dl>
          <div><dt>Invoice total</dt><dd>$2,164.86</dd></div>
          <div><dt>Paid so far</dt><dd>$1,000.00</dd></div>
          <div className="res"><dt>Still owed</dt><dd>$1,164.86</dd></div>
        </dl>
        <p>The figures on the screen above. Everything below is built to keep this arithmetic honest.</p>
      </Reveal>

      <Sec id="problem" n="01" label="The problem" title="Know how much cash has really arrived">
        <Reveal as="blockquote" className="pull">{config.crm.problem}</Reveal>
        <ul className="nevers">
          {NEVER.map((x, i) => (
            <Reveal as="li" key={x.h} delayMs={i * 90}>
              <h3>{x.h}</h3>
              <p>{x.p}</p>
            </Reveal>
          ))}
        </ul>
      </Sec>

      <Sec id="tour" n="02" label="The workflow" title="The defining workflow, as a tour you can operate">
        <p className="lede wide">{config.crm.workflow}</p>
        <ol className="route" aria-label="The workflow in order">
          <li><b>Issue</b> a client invoice <span>tour A</span></li>
          <li><b>Download</b> its PDF <span>real screen</span></li>
          <li><b>Record</b> a partial payment <span>tour B</span></li>
          <li>And an <b>expense</b> <span>real screen</span></li>
          <li><b>Check</b> the balance and cash <span>tour C</span></li>
          <li><b>Settle</b> the invoice <span>tour B</span></li>
        </ol>
        <p className="fine wide">The three instruments run in your browser on small synthetic data read off the real screenshots. They do not talk to any backend. The PDF and the expense form are not simulated; see them on the real screens.</p>
        <InvoiceBuilder />
        <PaymentTimeline />
        <CashToggle />
      </Sec>

      <Sec id="screens" n="03" label="Real screens" title="What the app looks like, unretouched">
        <p className="lede wide">Fifteen captures of the running app: five screens at desktop, tablet and phone widths. Choose a screen and a size. Tall captures scroll inside their frame at their real size.</p>
        <ScreenGallery />
      </Sec>

      <Sec id="built" n="04" label="How it is built" title="One rule, enforced twice">
        <p className="lede wide">The arithmetic is checked in the browser for feedback and again on the server and in the database for safety. A rule that matters is not left to one layer.</p>
        <ol className="flow">
          {FLOW.map((f, i) => (
            <Reveal as="li" key={f.t} delayMs={i * 110}>
              <span className="flow-n" aria-hidden="true">{i + 1}</span>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
              <span className="flow-tag">{f.tag}</span>
            </Reveal>
          ))}
        </ol>
        <p className="fine wide">Receipts are stored on a mounted volume (/data/uploads in the container). Invoice and money state live only in PostgreSQL. There is no background worker.</p>
        <h3 className="sub">Stack</h3>
        <ul className="stack">{config.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <h3 className="sub">What is implemented</h3>
        <ul className="impl">{config.implemented.map((s) => <li key={s}>{s}</li>)}</ul>
      </Sec>

      <Sec id="verified" n="05" label="What was verified" title="Checked by the project's own record">
        <ul className="stamps">
          {stamps.map((s, i) => (
            <Reveal as="li" key={s.l} delayMs={i * 100}>
              <b>{s.n}</b><span>{s.l}</span><small>{s.s}</small>
            </Reveal>
          ))}
        </ul>
        <dl className="verified">
          {config.verified.map((v) => <div key={v.label}><dt>{v.label}</dt><dd>{v.value}</dd></div>)}
          <div><dt>Whole gate, fresh clone</dt><dd>20 passed, 0 failed, 1 blocked (an informational audit of the full dependency tree, dev tooling included) and 1 not run (there is no performance harness for this project). Recorded in the CRM&rsquo;s review packet.</dd></div>
        </dl>
      </Sec>

      <Sec id="limits" n="06" label="Honest limits" title="What it does not do">
        <ul className="limits">
          {config.limits.map((l) => <li key={l}>{l}</li>)}
          <li>Accounts are managed by an operator. Checked in Chromium only. Accessibility is automated (axe) plus keyboard-reachable controls, with no manual screen-reader pass.</li>
          <li>On this site: the tour is illustrative and uses synthetic rows read off the screenshots. The screenshot database also held a few rows made by the app&rsquo;s automated tests, which the captions point out.</li>
        </ul>
      </Sec>

      <Sec id="links" n="07" label="Elsewhere" title="Read more">
        <LinkRow config={config} className="links" linkClassName="btn ghost" />
      </Sec>

      <footer className="foot">
        <p>Ledgerleaf Press is a showcase site, not the application: no sign-in, no backend, no third-party requests. {config.crm.appName} is an original implementation inspired by {config.crm.inspiredBy}; there is no affiliation.</p>
      </footer>
    </>
  );
}
