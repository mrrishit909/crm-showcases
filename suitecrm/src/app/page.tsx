import type { ReactNode } from 'react';
import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { Architecture } from '../components/Architecture';
import { ImportCheck } from '../components/ImportCheck';
import { Measured } from '../components/Measured';
import { ReportBuilder } from '../components/ReportBuilder';
import { Screens } from '../components/Screens';
import { WorkflowPlayer } from '../components/WorkflowPlayer';
import { config } from '../site.config';

function Section({ id, n, title, lede, children }: { id: string; n: string; title: string; lede?: string; children: ReactNode }) {
  return (
    <section id={id} className="sec" aria-labelledby={`${id}-h`}>
      <Reveal className="sec__head">
        <span className="sec__n mono" aria-hidden="true">{n}</span>
        <h2 id={`${id}-h`}>{title}</h2>
        {lede ? <p className="sec__lede">{lede}</p> : null}
      </Reveal>
      {children}
    </section>
  );
}

const split = (v: string): [string, string] => {
  const i = v.indexOf(': ');
  return i > 0 ? [v.slice(0, i), v.slice(i + 2)] : [v, ''];
};

export default function Page() {
  return (
    <div className="page">
      <header className="hero" id="top">
        <div className="hero__text">
          <p className="eyebrow mono">A product tour of {config.crm.appName}, inspired by {config.crm.inspiredBy}</p>
          <h1 className="hero__h1">{config.name.split(' ')[0]} <span>{config.name.split(' ').slice(1).join(' ')}</span></h1>
          <p className="lede">{config.tagline}</p>
          <div className="cta">
            <a className="btn btn--primary" href="#tour">Try the tour</a>
            <a className="btn" href="#screens">See the real screens</a>
          </div>
        </div>
        <div className="hero__shot">
          <div className="win">
            <p className="win__bar mono"><span>capture</span><span>dashboard, seeded demo company</span><span className="win__dim win__dim--wide">1440 x 900</span><span className="win__dim win__dim--narrow">390 wide</span></p>
            <Shot className="win__img win__img--wide" src="dashboard-desktop-1440x900.webp" width={1440} height={900} alt="The Meridian dashboard: five count tiles, a pipeline-by-stage bar chart and table, and an automation strip." />
            <Shot className="win__img win__img--narrow" src="dashboard-mobile-390x844.webp" width={390} height={1471} alt="The Meridian dashboard at 390 pixels wide: count tiles stacked in one column above the pipeline chart." />
          </div>
          <p className="win__cap">A real capture of the running app with synthetic data. The mobile view shows the top of a longer page; every screen is in full further down.</p>
        </div>
        <ul className="strip" aria-label="Facts from the verification record">
          <li><b className="mono">3</b><span>entities a report can cover, from a fixed field list</span></li>
          <li><b className="mono">4</b><span>retry delays (30 s, 2 min, 10 min, 1 h) before a dead letter</span></li>
          <li><b className="mono">1</b><span>task per run and step, even when a worker is killed</span></li>
          <li><b className="mono">100,000</b><span>contacts in one measured run on one laptop; not a capacity claim</span></li>
        </ul>
      </header>

      <Section id="problem" n="01" title="An operations team needs three promises kept" lede={config.crm.problem}>
        <div className="three">
          <Reveal as="article" className="promise">
            <h3>Reports managers can rely on</h3>
            <p>A report is a list of field names from a fixed catalogue, aggregated in PostgreSQL. Results are cached per access scope and data version, so an owner&apos;s numbers never reach a member and any write retires every cached result.</p>
          </Reveal>
          <Reveal as="article" className="promise" delayMs={80}>
            <h3>Imports that explain every rejected row</h3>
            <p>Every row is validated and every problem in it is listed with its row number and reason. A sample with ten rows gives 6 valid, 4 with errors and 1 repeated inside the file, before anything is written.</p>
          </Reveal>
          <Reveal as="article" className="promise" delayMs={160}>
            <h3>Automations that happen once</h3>
            <p>Processing is at least once, so every effect is idempotent in the database. Runs can be inspected afterwards, keep the version they started with, and survive a worker crash. One window cannot be closed, and the site shows it.</p>
          </Reveal>
        </div>
        <Reveal as="ol" className="wf">
          {[
            ['Import a mixed-validity CSV and read the row errors', '#t-import'],
            ['Run a grouped report', '#t-report'],
            ['Win a qualifying opportunity and watch the workflow run', '#t-run'],
            ['Kill the worker mid-run and see the run finish with one task', '#t-run'],
            ['Win a smaller opportunity and read why nothing ran', '#t-run'],
          ].map(([t, href], i) => (
            <li key={t}><a href={href}><span className="mono">{i + 1}</span>{t}</a></li>
          ))}
        </Reveal>
      </Section>

      <Section id="tour" n="02" title="The defining workflow, in your hands" lede="Three working models, each running in this page on synthetic data. They follow the app's own rules; they are not the app.">
        <div className="chapter" id="t-import">
          <h3><span className="mono">Step 1</span> Import a mixed file and read the row errors</h3>
          <ImportCheck />
        </div>
        <div className="chapter" id="t-report">
          <h3><span className="mono">Step 2</span> Build a grouped report from the allowlist</h3>
          <ReportBuilder />
        </div>
        <div className="chapter" id="t-run">
          <h3><span className="mono">Steps 3 to 5</span> Play a workflow run, then break it</h3>
          <WorkflowPlayer />
        </div>
      </Section>

      <Section id="measured" n="03" title="Measured, not claimed" lede="The only performance numbers on this site, copied from the app's own benchmark record.">
        <Measured />
      </Section>

      <Section id="screens" n="04" title="The real screens" lede="Screenshots of the running app, desktop and phone, with what is actually visible in each.">
        <Screens />
      </Section>

      <Section id="built" n="05" title="How it is built" lede="Two flows carry the whole product: a report goes through a catalogue, an event goes through an outbox.">
        <Architecture />
        <div className="two">
          <Reveal className="card">
            <h3>Stack</h3>
            <ul className="tags">{config.stack.map((s) => <li key={s} className="mono">{s}</li>)}</ul>
          </Reveal>
          <Reveal className="card" delayMs={80}>
            <h3>What is implemented</h3>
            <ul className="plain">{config.implemented.map((s) => <li key={s}>{s}</li>)}</ul>
          </Reveal>
        </div>
      </Section>

      <Section id="verified" n="06" title="What was verified" lede="From the app's verification record. The numbers on this page come from these runs and nowhere else.">
        <dl className="ver">
          {config.verified.map((v) => {
            const [head, rest] = split(v.value);
            return (
              <Reveal key={v.label} className="ver__i">
                <dt>{v.label}</dt>
                <dd><b>{head}</b>{rest ? <span>{rest}</span> : null}</dd>
              </Reveal>
            );
          })}
        </dl>
      </Section>

      <Section id="limits" n="07" title="Honest limits" lede="What the app does not do, and what the evidence does not show.">
        <ul className="limits">
          {config.limits.map((l, i) => (
            <Reveal as="li" key={l} delayMs={i * 60}>{l}</Reveal>
          ))}
        </ul>
        <p className="note">
          The tour above is a labelled product tour: its datasets are generated here, its workflow frames are scripted from the documented run model, and none of it talks to a server. The measured numbers are quoted from the benchmark record and nowhere else.
        </p>
      </Section>

      <Section id="links" n="08" title="Links">
        <LinkRow config={config} className="links" linkClassName="links__a" />
      </Section>

      <footer className="foot mono">Meridian Desk is a showcase for an original implementation inspired by {config.crm.inspiredBy}. It is not affiliated with or endorsed by that project. All people, companies and data on this page are synthetic.</footer>
    </div>
  );
}
