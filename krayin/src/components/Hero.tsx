import { Shot } from '@showcase/kit';
import { config } from '../site.config';
import { LEADS, ROLES, ROLE_ORDER, visibleLeads } from '../lib/model';

function Conn() {
  return (
    <svg className="conn" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="conn-line" d="M4 20H33" pathLength={1} />
      <path className="conn-head" d="M28 14l7 6-7 6" />
    </svg>
  );
}

export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="hero-top">
          <a className="brand" href="#top" aria-label={`${config.name}, top of page`}>
            <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false"><path d="M9 4h14l4 10H5z" fill="var(--accent)" /><path d="M5 17h22l-3 11H8z" fill="none" stroke="var(--ink)" strokeWidth="2" /></svg>
            <span>{config.name}</span>
          </a>
          <nav aria-label="Sections">
            <a href="#problem">Problem</a><a href="#tour">Tour</a><a href="#screens">Screens</a><a href="#built">Built</a><a href="#verified">Verified</a><a href="#limits">Limits</a>
          </nav>
        </div>
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow mono">Showcase for {config.crm.appName}, an original CRM inspired by {config.crm.inspiredBy}</p>
            <h1>{config.name}</h1>
            <p className="lede">{config.tagline}</p>
            <p className="lede-sub">A product tour with synthetic data and real screenshots. The application itself is not hosted, so there is nothing to sign in to here.</p>
            <p className="cta"><a className="btn primary" href="#tour">Route a lead</a><a className="btn" href="#screens">See the real screens</a></p>
          </div>
          <div className="hero-shot">
            <Shot
              src="routing-desktop-1440x900.webp"
              alt="Keystone Routing page: the order in which a new lead is assigned (1000 plus employees to Enterprise, then NY, MA, CT to East, then CA, WA, OR to West, fallback East), the three rules with Turn off, Edit and Delete, and the teams with their reps."
              caption="The real routing console: rules by priority, a fallback team, reps you can pause."
              width={1440}
              height={900}
              priority
            />
          </div>
        </div>
      </div>
      <div className="strip">
        <div className="wrap strip-in">
          <div>
            <h2 className="strip-h mono">One lead, routed</h2>
            <div className="trail dark">
              <div className="node"><span className="k">Lead</span><span className="v">NY, 50 employees</span></div>
              <Conn />
              <div className="node"><span className="k">Rule</span><span className="v">20 East territories</span></div>
              <Conn />
              <div className="node"><span className="k">Team</span><span className="v">East</span></div>
              <Conn />
              <div className="node final"><span className="k">Rep</span><span className="v">Next in round robin</span></div>
            </div>
          </div>
          <div>
            <h2 className="strip-h mono">The same nine leads, three roles</h2>
            <ul className="vis">
              {ROLE_ORDER.map((r) => {
                const n = visibleLeads(r, LEADS).length;
                return (
                  <li key={r}>
                    <span className="who">{ROLES[r].system}</span>
                    <span className="sq" aria-hidden="true">{LEADS.map((l, i) => <i key={l.id} className={i < n ? 'on' : ''} />)}</span>
                    <span className="mono n">{n} of {LEADS.length}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
