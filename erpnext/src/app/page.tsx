import { asset, LinkRow, Shot } from '@showcase/kit';
import { config } from '../site.config';
import { Idempotency } from '../components/Idempotency';
import { Motion } from '../components/Motion';
import { Tour } from '../components/Tour';

const MODULES = [
  { g: 'C', name: 'CRM', owns: 'Customers and opportunities', rule: 'Never touches stock or the ledger.' },
  { g: 'S', name: 'Sales', owns: 'Sales orders, invoices and payments', rule: 'Reaches Inventory and Ledger only through their service functions, inside one transaction.' },
  { g: 'I', name: 'Inventory', owns: 'Products, warehouses, stock levels and movements', rule: 'Stock on hand is derived from movements and can never go below zero.' },
  { g: 'L', name: 'Ledger', owns: 'Accounts, journal entries, trial balance, receivables', rule: 'The only place journal rows are written. History is reversed, never edited.' },
];

const RAIL = [
  { g: 'C', mod: 'CRM', title: 'Opportunity won', text: 'Marked Won. It already carries the customer and the lines.' },
  { g: 'S', mod: 'Sales', title: 'Sales order', text: 'Converts once, with nothing retyped, then is confirmed.' },
  { g: 'I', mod: 'Inventory', title: 'Stock', text: 'Receive 10, fulfill 3 at moving-average cost. Seven remain.' },
  { g: 'S', mod: 'Sales to Ledger', title: 'Invoice', text: '300.00 plus 24.00 tax. Receivables are debited.' },
  { g: 'S', mod: 'Sales to Ledger', title: 'Payment', text: '324.00 in. Receivables clear to 0.00.' },
  { g: 'L', mod: 'Ledger', title: 'Trial balance', text: 'Summed from posted lines: debits equal credits.' },
];

const FAILS = [
  { h: 'A retry posts twice', t: 'Every state-changing command needs an Idempotency-Key. A retry with the same key and payload gets the stored response back and runs nothing.' },
  { h: 'Stock goes below zero', t: 'The service checks under a row lock and a database CHECK backs it up. A refusal is a 409 and changes nothing.' },
  { h: 'The books drift', t: 'A deferred database trigger rejects any entry whose debits differ from its credits. Journal rows and stock movements cannot be updated or deleted, only reversed.' },
];

/** a real screenshot with its caption and a link to the untouched full-size file */
function Frame({ src, w, h, alt, caption, kind }: { src: string; w: number; h: number; alt: string; caption: string; kind?: 'tablet' | 'phone' }) {
  return (
    <div className={`ff-item${kind ? ` ff-${kind}` : ''}`}>
      <Shot src={src} width={w} height={h} className="ff-sheet" alt={alt} caption={caption} />
      <a className="ff-full" href={asset(`/shots/${src}`)}>Open the full-size screenshot<span className="sr-only"> of {src.replace('.webp', '').replace(/-/g, ' ')}</span></a>
    </div>
  );
}

export default function Page() {
  return (
    <>
      <Motion />
      <header className="ff-nav">
        <div className="ff-wrap ff-nav-in">
          <a href="#main" className="ff-brand"><span aria-hidden="true" className="ff-brand-mark">F</span>Fennel Flow</a>
          <nav aria-label="Sections">
            <a href="#modules" className="ff-nav-opt">Modules</a>
            <a href="#tour">Journey</a>
            <a href="#once" className="ff-nav-opt">Once</a>
            <a href="#screens">Screens</a>
            <a href="#limits">Limits</a>
          </nav>
        </div>
      </header>

      <section className="ff-hero" aria-labelledby="top-h">
        <div className="ff-wrap ff-hero-in">
          <div className="ff-hero-copy">
            <p className="ff-eyebrow" data-intro>Fennel Flow · a showcase of Fennel Distribution, a CRM inspired by ERPNext</p>
            <h1 id="top-h" data-intro>{config.tagline}</h1>
            <i className="ff-hero-rule" data-hero-rule aria-hidden="true" />
            <p className="ff-hero-p" data-intro>{config.crm.problem} This page walks through the app with real screenshots and a labelled product tour.</p>
            <ul className="ff-ticks" aria-label="The defining journey in five numbers">
              <li data-tick>10 units received</li>
              <li data-tick>3 fulfilled</li>
              <li data-tick>7 remain</li>
              <li data-tick>Receivables 0.00</li>
              <li data-tick>Debits = credits</li>
            </ul>
            <p className="ff-cta" data-intro>
              <a className="ff-btn ff-btn-primary" href="#tour">Walk the journey</a>
              <a className="ff-btn" href="#screens">See the real screens</a>
            </p>
          </div>
          <div className="ff-hero-shot" data-hero-shot>
            <Shot
              src="dashboard-desktop-1440x900.webp"
              width={1440}
              height={900}
              priority
              className="ff-sheet"
              alt="The Fennel Distribution dashboard on a desktop screen: a module sidebar, six summary tiles (cash, receivables, inventory value, open opportunities, orders to fulfill, invoices to collect), a Books and stock integrity list with every check passing, and recent stock movements and journal entries."
              caption="The app's dashboard, a real screenshot of a local run with synthetic data. Everything on it is derived from posted stock movements and journal entries."
            />
          </div>
        </div>
      </section>

      <section id="problem" className="ff-section" aria-labelledby="problem-h">
        <div className="ff-wrap ff-problem">
          <div>
            <p className="ff-folio" data-rule><span>Folio 01</span><span>The problem</span></p>
            <h2 id="problem-h" className="ff-h2">A small distributor needs sales, stock and books to agree</h2>
            <p className="ff-lede">{config.crm.problem} Three things quietly go wrong in a tool that does not guard against them.</p>
          </div>
          <ol className="ff-fails">
            {FAILS.map((f, i) => (
              <li key={f.h} data-pop>
                <span className="ff-failnum" aria-hidden="true">{i + 1}</span>
                <h3>{f.h}</h3>
                <p>{f.t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="modules" className="ff-section" aria-labelledby="modules-h">
        <div className="ff-wrap">
          <p className="ff-folio" data-rule><span>Folio 02</span><span>Four modules, one flow</span></p>
          <h2 id="modules-h" className="ff-h2">Four modules with hard service boundaries</h2>
          <p className="ff-lede">Each module owns its own records. Work crosses a boundary only through a service function, so the rules about stock and the ledger live in exactly one place.</p>
          <ul className="ff-mods">
            {MODULES.map((m) => (
              <li key={m.name} data-pop>
                <span className="ff-glyph" aria-hidden="true">{m.g}</span>
                <h3>{m.name}</h3>
                <p className="ff-owns">{m.owns}</p>
                <p>{m.rule}</p>
              </li>
            ))}
          </ul>
          <p className="ff-railhead">One deal, followed through all four</p>
          <ol className="ff-rail" data-rail aria-label="A deal moving through the modules">
            {RAIL.map((r, i) => (
              <li key={r.title} data-node>
                <span className="ff-marker" data-marker aria-hidden="true">{r.g}</span>
                <div className="ff-nbody" data-body>
                  <p className="ff-nmod">{r.mod}</p>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
                {i < RAIL.length - 1 ? <span className="ff-link" aria-hidden="true"><i data-seg /></span> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Tour />
      <Idempotency />

      <section id="screens" className="ff-section" aria-labelledby="screens-h">
        <div className="ff-wrap">
          <p className="ff-folio" data-rule><span>Folio 05</span><span>The real screens</span></p>
          <h2 id="screens-h" className="ff-h2">What it looks like after the journey</h2>
          <p className="ff-lede">Real screenshots of the running app with synthetic data. The &ldquo;E2E&rdquo; names on them are test fixtures. Nothing is cropped or edited.</p>

          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a sideways-scrolling region must be reachable by keyboard */}
          <div className="ff-strip" role="region" aria-label="Desktop screenshots, scroll sideways on small screens" tabIndex={0}>
            <Frame
              src="order-desktop-1440x900.webp"
              w={1440}
              h={900}
              alt="Sales order page on a desktop screen. Summary shows the customer, a Confirmed status and a link to the opportunity; one line shows 3 ordered, 3 fulfilled and 3 invoiced at 100.00 for a 300.00 total before tax; a fulfillment links to its journal entry; one invoice is issued for 324.00 with 324.00 paid."
              caption="The sales order after the journey: 3 ordered, 3 fulfilled, 3 invoiced, and an invoice of 324.00 with 324.00 paid. It was converted from the opportunity, linked at the top, and the fulfillment links to its journal entry."
            />
            <Frame
              src="trial-balance-desktop-1440x900.webp"
              w={1440}
              h={900}
              alt="Trial balance page on a desktop screen: eight accounts from 1000 Cash to 5000 Cost of Goods Sold with debit and credit balances, a totals row marked balanced at 40,999.80 on each side, and a list of integrity checks that all pass."
              caption="The trial balance, summed from posted journal lines: eight accounts, totals marked balanced at 40,999.80 on both sides, and seven integrity checks all passing."
            />
          </div>

          <p className="ff-railhead">The same app at 768 and 390 pixels wide</p>
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a sideways-scrolling region must be reachable by keyboard */}
          <div className="ff-strip ff-strip-dev" role="region" aria-label="Tablet and phone screenshots, scroll sideways on small screens" tabIndex={0}>
            <Frame
              src="order-tablet-768x1024.webp"
              w={768}
              h={1024}
              kind="tablet"
              alt="The sales order page on a 768 pixel wide screen: the module sidebar stays on the left, and the lines table runs past the right edge of the frame."
              caption="Tablet, 768 by 1024. The sidebar stays; the wide lines table scrolls sideways inside the page and is cut at the frame edge."
            />
            <Frame
              src="trial-balance-tablet-768x1024.webp"
              w={768}
              h={1024}
              kind="tablet"
              alt="The trial balance on a 768 pixel wide screen with the sidebar, all eight accounts with debit and credit columns, the balanced totals row and the integrity checks."
              caption="Tablet, 768 by 1024: the whole trial balance, totals and checks fit beside the sidebar."
            />
            <Frame
              src="dashboard-mobile-390x844.webp"
              w={390}
              h={844}
              kind="phone"
              alt="The dashboard on a 390 pixel wide phone: a menu button replaces the sidebar, the summary tiles sit in two columns, and the integrity checks list begins below."
              caption="Phone, 390 by 844: the sidebar collapses behind a menu button and the tiles go two across."
            />
            <Frame
              src="trial-balance-mobile-390x844.webp"
              w={390}
              h={844}
              kind="phone"
              alt="The trial balance on a 390 pixel wide phone: the table shows code, account, type and debit columns, with the credit column running past the right edge."
              caption="Phone, 390 by 844: the table scrolls sideways, so the credit column starts beyond the frame."
            />
          </div>
        </div>
      </section>

      <section id="built" className="ff-section" aria-labelledby="built-h">
        <div className="ff-wrap">
          <p className="ff-folio" data-rule><span>Folio 06</span><span>How it is built</span></p>
          <h2 id="built-h" className="ff-h2">Three layers, and the database has the last word</h2>
          <p className="ff-lede">The application checks the rules, and PostgreSQL enforces the ones that matter even if the application, or someone with raw SQL, gets it wrong.</p>
          <div className="ff-stack">
            <div className="ff-layer" data-pop>
              <p className="ff-nmod">Layer 1 · Interface and API</p>
              <h3>Next.js 16 and React 19</h3>
              <p>Pages for the four modules and a REST API under /api/v1. Sign-in is NextAuth v4 (JWT), and the role is re-read from the database on every request. Every state-changing business command requires an Idempotency-Key header.</p>
            </div>
            <i className="ff-down" aria-hidden="true" />
            <div className="ff-layer ff-layer-mid" data-pop>
              <p className="ff-nmod">Layer 2 · Services</p>
              <h3>One service per module boundary</h3>
              <ul className="ff-chips">
                <li>CRM</li><li>Sales</li><li>Inventory</li><li>Ledger</li>
              </ul>
              <p>Sales calls Inventory (issue stock) and Ledger (post) inside a single transaction. Locks are always taken in the same order: order, stock levels, invoice, then the number counters, so concurrent commands cannot deadlock.</p>
            </div>
            <i className="ff-down" aria-hidden="true" />
            <div className="ff-layer" data-pop>
              <p className="ff-nmod">Layer 3 · PostgreSQL 16 with Prisma 7</p>
              <h3>Invariants the database enforces</h3>
              <ul className="ff-chips ff-chips-amber">
                <li>Deferred balance triggers</li>
                <li>No update or delete on journal and stock history</li>
                <li>Stock quantity CHECK at least 0</li>
                <li>One posting per source document</li>
                <li>Tenant-scoped foreign keys</li>
              </ul>
              <p>Stock on hand is derived from movements, and the integrity report proves the stock levels, the Inventory account and the receivables sub-ledger all agree.</p>
            </div>
          </div>
          <ul className="ff-stackrow" aria-label="Stack">
            {config.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </section>

      <section id="verified" className="ff-section" aria-labelledby="verified-h">
        <div className="ff-wrap">
          <p className="ff-folio" data-rule><span>Folio 07</span><span>What was verified</span></p>
          <h2 id="verified-h" className="ff-h2">Checked from a fresh clone, with the record kept</h2>
          <p className="ff-lede">Taken from the app&rsquo;s own review packet, not from this page. The gate ran against a clean clone at commit ee6b650.</p>
          <ul className="ff-figs" aria-label="Verification counts at the gate">
            <li data-pop><b>10</b><span>unit tests</span></li>
            <li data-pop><b>57</b><span>integration tests on a real PostgreSQL</span></li>
            <li data-pop><b>15</b><span>end-to-end tests</span></li>
            <li data-pop><b>15</b><span>live security checks</span></li>
          </ul>
          <dl className="ff-tape">
            {config.verified.map((v) => (
              <div key={v.label} data-pop><dt>{v.label}</dt><dd>{v.value}</dd></div>
            ))}
            <div data-pop><dt>Accessibility</dt><dd>Automated (axe) plus keyboard-reachable controls. There was no manual screen-reader pass.</dd></div>
            <div data-pop><dt>Not run</dt><dd>Performance testing: it was not required for this project and no harness exists.</dd></div>
          </dl>
        </div>
      </section>

      <section id="limits" className="ff-section" aria-labelledby="limits-h">
        <div className="ff-wrap ff-limits">
          <div>
            <p className="ff-folio" data-rule><span>Folio 08</span><span>Honest limits</span></p>
            <h2 id="limits-h" className="ff-h2">What it is not</h2>
            <p className="ff-lede">A small, careful distributor&rsquo;s tool, and not statutory accounting software. This is what it deliberately leaves out.</p>
          </div>
          <ul className="ff-limitlist">
            {config.limits.map((l) => <li key={l} data-pop>{l}</li>)}
            <li data-pop>Accounts are created by an operator command-line tool: there is no email, invitation or self-service recovery.</li>
            <li data-pop>Checked in Chromium only.</li>
            <li data-pop>This site is a showcase: the app is not publicly hosted, the journey above is a tour computed in your browser, and the screenshots come from a local run.</li>
          </ul>
        </div>
      </section>

      <footer className="ff-section ff-foot" aria-labelledby="links-h">
        <div className="ff-wrap">
          <p className="ff-folio" data-rule><span>Folio 09</span><span>Links</span></p>
          <h2 id="links-h" className="ff-h2">Take it from here</h2>
          <LinkRow config={config} className="ff-links" linkClassName="ff-linkbtn" />
          <p className="ff-fine">Fennel Distribution is an original implementation. ERPNext is named only as the inspiration, with no affiliation or endorsement implied. All data shown is synthetic.</p>
        </div>
      </footer>
    </>
  );
}
