import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { config } from '../site.config';
import { Build } from '../components/Build';
import { Screens } from '../components/Screens';
import { Tour } from '../components/Tour';

const LAYERS = [
  ['Navigation', 'off', 'The link leaves the menu.'],
  ['Pages', 'off', 'The page explains that the module is switched off.'],
  ['API', 'off', 'Every endpoint answers 403 module_disabled.'],
  ['Writes', 'off', 'Database triggers refuse writes to its tables.'],
  ['Background work', 'off', 'The worker skips workspaces that have it off.'],
  ['Data', 'kept', 'Every record stays, and comes back unchanged.'],
] as const;

// numbers as written in the app's REVIEW.md (see site.config.ts verified[0])
const PLATES = [['34', 'integration tests on a real PostgreSQL database'], ['15', 'browser tests with the real worker'], ['2', 'unit tests'], ['0', 'vulnerabilities in the production dependency tree']] as const;

const Head = ({ u, id, children, kicker }: { u: string; id?: string; children: string; kicker: string }) => (
  <header className="sec__head">
    <p className="plate mono"><span>{u}</span>{kicker}</p>
    <h2 id={id}>{children}</h2>
  </header>
);

export default function Page() {
  return (
    <div className="page" id="top">
      <section className="hero" aria-labelledby="hero-h">
        <p className="kicker mono">Showcase site <span aria-hidden="true">/</span> inspired by Dolibarr</p>
        <h1 id="hero-h">Rackhouse<span className="dot" aria-hidden="true">.</span></h1>
        <div className="ruler" aria-hidden="true" />
        <div className="hero__cols">
          <div className="hero__text">
            <p className="hero__lede">{config.tagline}</p>
            <p className="hero__cta">
              <a className="btn btn--solid" href="#tour">Try the rack</a>
              <a className="btn btn--ghost" href="#screens">See the real screens</a>
            </p>
            <ul className="hero__facts mono">
              <li>Not publicly hosted</li>
              <li>Screens are real captures</li>
              <li>The tour uses fictional data</li>
            </ul>
          </div>
          <div className="hero__screen">
            <Shot className="monitor monitor--hero" priority src="modules-desktop-1440x900.webp" width={1440} height={900}
              alt="The Modules page of the app: Contacts and Sales are On, Inventory and Invoicing are Off with badges reading 12 records kept and 5 records kept."
              caption="Real capture of the app's Modules page: Contacts and Sales on, Inventory and Invoicing off but keeping their records." />
            <Shot className="monitor monitor--heroSm" src="dashboard-mobile-390x844.webp" width={390} height={844}
              alt="The dashboard of the app on a phone: 2 of 4 modules are on. Inventory and Invoicing read Off, keeping 12 record(s) and 5 record(s)."
              caption="Real capture of the app's dashboard on a phone: two modules on, two off but keeping their records." />
          </div>
        </div>
      </section>

      <section className="sec" id="problem" aria-labelledby="problem-h">
        <Reveal><Head u="U01" kicker="The problem" id="problem-h">Off has to mean off</Head></Reveal>
        <div className="problem">
          <Reveal className="problem__lead"><p>{config.crm.problem}</p></Reveal>
          <ul className="layers">
            {LAYERS.map(([name, state, text], i) => (
              <li key={name}>
                <Reveal delayMs={i * 60}>
                  <p className="mono layers__name">{name}</p>
                  <p className="layers__state" data-state={state}>{state === 'off' ? 'Off' : 'Kept'}</p>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec sec--tint" id="tour" aria-labelledby="tour-h">
        <Reveal><Head u="U02" kicker="Product tour" id="tour-h">Try the rack</Head></Reveal>
        <p className="sec__intro">Four modules, switched per workspace. Sales needs Contacts. Invoicing needs Contacts, Sales and Inventory. Contacts and Inventory need nothing. The rules below are the app&apos;s own registry running in this page; the demo company starts with Contacts and Sales on.</p>
        <Tour />
      </section>

      <section className="sec" id="screens" aria-labelledby="screens-h">
        <Reveal><Head u="U03" kicker="Real screens" id="screens-h">What the app looks like</Head></Reveal>
        <Screens />
      </section>

      <section className="sec" id="build" aria-labelledby="build-h">
        <Reveal><Head u="U04" kicker="How it is built" id="build-h">Every layer asks the same question</Head></Reveal>
        <p className="sec__intro">Switching a module off is not a hidden menu item. The registry defines the modules; the switches live in the database; each layer below asks whether the module is on for the workspace before it does anything.</p>
        <Build config={config} />
        <h3 className="sub">What the app implements</h3>
        <ol className="impl">{config.implemented.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>

      <section className="sec" id="verified" aria-labelledby="verified-h">
        <Reveal><Head u="U05" kicker="What was verified" id="verified-h">Checked on a fresh clone</Head></Reveal>
        <ul className="plates">
          {PLATES.map(([n, t]) => <li key={t}><span className="plates__n">{n}</span><span>{t}</span></li>)}
        </ul>
        <dl className="ledger">
          {config.verified.map((v) => <div key={v.label}><dt className="mono">{v.label}</dt><dd>{v.value}</dd></div>)}
        </dl>
        <p className="sec__intro">Not measured: performance (the project had no performance requirement) and a manual screen-reader pass (accessibility in the app is automated axe checks plus keyboard reachability). The app was tested in Chromium only.</p>
      </section>

      <section className="sec" id="limits" aria-labelledby="limits-h">
        <Reveal><Head u="U06" kicker="Honest limits" id="limits-h">What it is not</Head></Reveal>
        <div className="limits">
          <ul>{config.limits.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="limits__site">
            <h3>About this site</h3>
            <p>It is a showcase, not the application, and it is not connected to it. The tour is a small model in your browser: the registry file is the app&apos;s own, read unchanged, and the 403 body has the shape the app&apos;s code produces, but no request leaves the page. The screenshots are real captures. Invoices are marked paid by a person in the app; nothing collects money.</p>
          </div>
        </div>
      </section>

      <section className="sec sec--links" id="links" aria-labelledby="links-h">
        <Reveal><Head u="U07" kicker="Links" id="links-h">Where to go next</Head></Reveal>
        <LinkRow config={config} className="links" linkClassName="btn btn--ghost" />
      </section>
    </div>
  );
}
