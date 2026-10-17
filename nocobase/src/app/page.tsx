import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { Bench } from '../components/Bench';
import { Gallery } from '../components/Gallery';
import { Diagram } from '../components/Diagram';
import { Hero } from '../components/Hero';
import { config } from '../site.config';

const Pick = ({ n, children }: { n: string; children: string }) => <p className="pick mb-5">{n} / {children}</p>;
const Framed = ({ tag, className, children }: { tag: string; className?: string; children: React.ReactNode }) => (
  <Reveal className={`relative ${className ?? ''}`}><span className="tag">{tag}</span>{children}</Reveal>
);

export default function Page() {
  return (
    <>
      <header className="wrap flex flex-wrap items-center justify-between gap-x-6 py-3">
        <p className="mono text-[13px] font-bold tracking-wider">LOOM ATELIER</p>
        <nav aria-label="Sections" className="nav -mr-3 flex flex-wrap text-[14px] font-semibold">
          <a href="#problem">Problem</a><a href="#bench">Bench</a><a href="#screens">Screens</a><a href="#built">Built</a><a href="#verified">Verified</a><a href="#limits">Limits</a>
        </nav>
      </header>

      <Hero />

      <section id="problem" className="section" aria-labelledby="problem-h">
        <div className="wrap grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <Reveal>
            <Pick n="01">The problem</Pick>
            <h2 id="problem-h" className="h2">An admin should not need a developer to add a field.</h2>
            <p className="lead mt-6">{config.crm.problem}</p>
          </Reveal>
          <Reveal delayMs={120}>
            <ol className="rule grid">
              <li><h3 className="h3">Define without code</h3><p className="text-[color:var(--muted)]">No source edit, Prisma generation, migration or restart. The model is data, changed in the browser.</p></li>
              <li><h3 className="h3">Everything else is generated</h3><p className="text-[color:var(--muted)]">Record forms, lists, filters, saved views and API validation all come from one shared set of field rules.</p></li>
              <li><h3 className="h3">Safe against the data you already have</h3><p className="text-[color:var(--muted)]">Every schema change is checked against all existing records first, and is never lossy: it is refused with the offenders, or applied as a validated conversion or backfill.</p></li>
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="bench" className="section" aria-labelledby="bench-h">
        <div className="wrap">
          <Reveal className="mb-10 grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
            <div>
              <Pick n="02">The bench</Pick>
              <h2 id="bench-h" className="h2">Build Assets, break it, then see who cannot see it.</h2>
            </div>
            <p className="lead">The defining workflow, on a small synthetic model in this page: add a field, create a record, make the field required against existing data, backfill, then check isolation. Every control works; rename, retype and archive are there too.</p>
          </Reveal>
          <Bench />
        </div>
      </section>

      <section id="screens" className="section" aria-labelledby="screens-h">
        <div className="wrap">
          <Reveal className="mb-12 grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
            <div>
              <Pick n="03">Real screens</Pick>
              <h2 id="screens-h" className="h2">The running app, with synthetic data.</h2>
            </div>
            <p className="lead">Screenshots of the real application, unedited. The Meridian IT records are seed data.</p>
          </Reveal>
          <Gallery />
          <div className="stagger hidden lg:grid">
            <Framed tag="Field builder" className="lg:col-span-8">
              <Shot className="mount" src="builder-desktop-1440x900.webp" width={1440} height={900} alt="The Loom field builder for the Assets collection: a table of five fields with their API names, types and settings, each with Edit, Rename and Archive buttons, then a who-can-do-what panel and a schema history from v1 collection created to v6." caption="Fields are metadata. Each shows its API name, type and settings; below, owners and members, and an append-only schema history (v1 to v6)." />
            </Framed>
            <Framed tag="Tablet, 768" className="lg:col-span-4 lg:mt-24">
              <Shot className="mount" src="data-tablet-768x1024.webp" width={768} height={1024} alt="The Assets data page on a tablet with the filter bar wrapped onto two lines and a list of asset records whose columns run past the right edge." caption="The generated list at tablet width. The filter bar wraps onto two lines and the table runs past the right edge." />
            </Framed>
            <Framed tag="Generated list" className="lg:col-span-7">
              <Shot className="mount" src="data-desktop-1440x900.webp" width={1440} height={900} alt="The Assets data page: Field, Condition and Value filter controls with an Add filter button, a Save view button, and a list of twelve asset records with serial numbers, status badges, purchase dates, prices and companies." caption="Twelve records in the list, with a filter bar and a Save view button. All of it was generated from the Assets fields." />
            </Framed>
            <Framed tag="Generated form" className="lg:col-span-5">
              <Shot className="mount" src="form-desktop-1440x900.webp" width={1440} height={900} alt="A New record dialog over the Assets list with fields Serial number marked required, Status, Purchase date, Price in US dollars and Company, and Cancel and Save buttons." caption="The New record dialog: one input per field, with Serial number marked required." />
            </Framed>
            <Framed tag="Collections" className="lg:col-span-6">
              <Shot className="mount" src="collections-desktop-1440x900.webp" width={1440} height={900} alt="The Collections page listing Assets, Companies, Contacts and Gadgets wyyuz with their API names, field counts, record counts and schema versions." caption="Four logical collections with API names, field and record counts and schema versions. Gadgets wyyuz is an extra collection that was in the demo data; it is shown as it was." />
              <p className="mt-5 max-w-md text-[color:var(--muted)]">The page says it itself: creating a collection never creates a SQL table. That sentence is on every builder page of the app.</p>
            </Framed>
            <Framed tag="Phone, 390" className="lg:col-span-3">
              <Shot className="mount" src="builder-mobile-390x844.webp" width={390} height={844} alt="The field builder on a phone with a menu button, the Assets title, Open data and Add field buttons, and a fields table that runs past the right edge." caption="The builder on a phone." />
            </Framed>
            <Framed tag="Phone, 390" className="lg:col-span-3">
              <Shot className="mount" src="form-mobile-390x844.webp" width={390} height={844} alt="The New record dialog on a phone with full-width inputs for each field and stacked Save and Cancel buttons." caption="The generated form on a phone." />
            </Framed>
          </div>
        </div>
      </section>

      <section id="built" className="section" aria-labelledby="built-h">
        <div className="wrap">
          <Reveal className="mb-12 grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
            <div>
              <Pick n="04">How it is built</Pick>
              <h2 id="built-h" className="h2">The model is rows. The rules are shared.</h2>
            </div>
            <p className="lead">Collections are logical: a collection is metadata, and its records are JSON rows in one table. That is the trade that makes changes instant, and it has costs, listed below.</p>
          </Reveal>
          <Diagram />
        </div>
      </section>

      <section id="verified" className="section" aria-labelledby="verified-h">
        <div className="wrap">
          <Reveal className="mb-12">
            <Pick n="05">What was verified</Pick>
            <h2 id="verified-h" className="h2">A fresh clone passed the whole gate.</h2>
          </Reveal>
          <Reveal className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['35', 'integration tests on a real PostgreSQL database built from the migrations'],
              ['14', 'end-to-end browser tests: builder to data, as owner, member and outsider'],
              ['32', 'model, validation and isolation rechecks on the finished build'],
              ['0', 'vulnerabilities in the production dependency tree'],
            ].map(([n, t]) => (
              <div key={t}><p className="stat">{n}</p><p className="mt-3 text-[color:var(--muted)]">{t}</p></div>
            ))}
          </Reveal>
          <Reveal className="mt-14 grid gap-8 lg:grid-cols-2">
            <ul className="rule">
              {config.verified.map((v) => <li key={v.label}><h3 className="h3">{v.label}</h3><p className="mono text-[13px] text-[color:var(--muted)]">{v.value}</p></li>)}
            </ul>
            <ul className="rule">
              {config.implemented.map((v) => <li key={v}><p>{v}</p></li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="limits" className="section" aria-labelledby="limits-h">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <Reveal>
            <Pick n="06">Honest limits</Pick>
            <h2 id="limits-h" className="h2">What it does not do, and what is not measured.</h2>
          </Reveal>
          <Reveal delayMs={120}>
            <ul className="lim">
              {config.limits.map((l) => <li key={l}>{l}</li>)}
              <li>Not built: formulas, rich text, per-field or per-record permissions, API keys, workflows or a visual page builder. Accounts are operator-managed.</li>
              <li>Chromium only. Accessibility is automated (axe) plus keyboard-reachable controls, with no manual screen-reader pass. No performance benchmark is claimed.</li>
              <li>The bench on this page is a labelled product tour: a simplified model in this page&apos;s own code, on synthetic rows. The real checks run in the server against PostgreSQL.</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section pb-24" aria-labelledby="links-h">
        <div className="wrap">
          <Reveal className="max-w-3xl">
            <Pick n="07">Links</Pick>
            <h2 id="links-h" className="h2">Read the case study.</h2>
            <LinkRow config={config} className="foot-links mt-8 grid gap-3 text-[color:var(--muted)]" linkClassName="text-lg font-semibold" />
          </Reveal>
          <p className="mono mt-20 max-w-3xl text-[12px] text-[color:var(--muted)]">Loom is an original implementation inspired by {config.crm.inspiredBy}; it is not affiliated with or endorsed by it. Every record, company and name on this page is synthetic.</p>
        </div>
      </section>
    </>
  );
}
