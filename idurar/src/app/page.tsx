import { LinkRow, Reveal, Shot } from '@showcase/kit';
import { config } from '../site.config';
import Architecture from '../components/Architecture';
import DeskTour from '../components/DeskTour';
import Screens from '../components/Screens';

const H2 = 'font-display text-[clamp(30px,4.6vw,54px)] font-bold leading-[1.05] tracking-[-0.01em]';
const KICK = 'font-display text-[14px] font-bold uppercase tracking-[0.16em]';

function Dove({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#24313f" />
      <circle cx="19" cy="21" r="10" fill="#ee6c4d" />
      <path d="M10 23 C15 11 25 12 29 18 C23 17 17 19 10 23 z" fill="#fff8f0" />
      <path d="M29 18 L35 19.5 L29 22 z" fill="#fff8f0" />
      <circle cx="25" cy="17" r="1.4" fill="#24313f" />
    </svg>
  );
}

const PROMISES = [
  { n: '1', h: 'The client sees the answer', t: 'A requester sees their own tickets, the public thread and the resolution, nothing more.', c: 'bg-sky-tint border-sky-ink', up: 'md:translate-y-0' },
  { n: '2', h: 'The team keeps its notes', t: 'A requester can never write or read an internal note. The tests scan every requester-reachable response for it.', c: 'bg-coral-tint border-coral-ink', up: 'md:translate-y-10' },
  { n: '3', h: 'Nobody moves a ticket that is not theirs', t: 'Every status change has a defined actor: the assigned agent or a manager. Only the requester or a manager reopens.', c: 'bg-paper border-ink', up: 'md:translate-y-20' },
];

export default function Page() {
  const l = config.links;
  return (
    <>
      <header className="px-4 py-4 sm:px-8"><div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
        <p className="flex items-center gap-2.5 font-display text-[20px] font-extrabold tracking-tight">
          <Dove className="h-9 w-9" />
          {config.name}
        </p>
        <nav aria-label="Sections" className="flex items-center gap-1 text-[15px] font-semibold">
          {[['Tour', '#journey'], ['My work', '#mywork', 'hidden sm:inline-flex'], ['Screens', '#screens'], ['Built', '#built', 'hidden md:inline-flex'], ['Verified', '#verified', 'hidden md:inline-flex'], ['Limits', '#limits', 'hidden md:inline-flex']].map(([t, h, c]) => (
            <a key={h} href={h} className={`${c ?? 'inline-flex'} min-h-[44px] items-center rounded-full px-3.5 hover:bg-coral-tint`}>{t}</a>
          ))}
        </nav>
      </div></header>

      {/* hero */}
      <section aria-labelledby="top" className="roost-grid overflow-hidden px-4 pb-16 pt-6 sm:px-8 md:pb-24 md:pt-10">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div>
            <p className={`${KICK} text-coral-ink`}>A showcase of {config.crm.appName}, inspired by {config.crm.inspiredBy}</p>
            <h1 id="top" className="mt-4 font-display text-[clamp(36px,4.7vw,66px)] font-extrabold leading-[1.02] tracking-[-0.015em]">
              A small support desk where the client sees the answer, and <span className="marker">only the answer.</span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-ink/90">
              Dovecote files requests, assigns them and keeps the team&apos;s notes private. Work one ticket through it below, then look at the real screens.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#journey" className="inline-flex min-h-[52px] items-center rounded-full border-2 border-ink bg-ink px-6 font-display text-[17px] font-bold text-cream shadow-[4px_4px_0_var(--accent)] transition-transform hover:-translate-y-0.5">Work the ticket</a>
              <a href="#screens" className="inline-flex min-h-[52px] items-center rounded-full border-2 border-ink bg-paper px-6 font-display text-[17px] font-bold transition-colors hover:bg-coral-tint">See the real screens</a>
            </div>
          </div>

          <Reveal>
            <div className="relative mx-auto w-full max-w-[680px] lg:max-w-none">
              <div className="rounded-3xl border-2 border-ink bg-paper p-2 shadow-[10px_10px_0_var(--accent)] sm:p-3">
                {/* desktop capture with an outline drawn over the internal note (annotation, the image is untouched) */}
                <div className="relative hidden md:block">
                  <Shot src="ticket-desktop-1440x900.webp" width={1440} height={1081} priority alt="Staff page for ticket number 1, Receipt printer prints blank paper. The conversation shows the requester's message, a reply labelled Sent to the requester, and a yellow note labelled Internal note: staff only." className="[&_img]:block [&_img]:h-auto [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-line" />
                  <span aria-hidden="true" className="pointer-events-none absolute left-[18%] top-[47.2%] h-[7.6%] w-[80.6%] rounded-lg border-[3px] border-dashed border-coral-ink" />
                  <span aria-hidden="true" className="absolute right-3 top-[55.2%] rounded-full bg-coral-ink px-3 py-1 font-display text-[13px] font-bold text-white shadow-md">Staff only: the requester never receives this</span>
                </div>
                {/* phone capture: a window onto the conversation, the whole capture is in the screens section */}
                <div className="md:hidden">
                  <Shot src="ticket-mobile-390x844.webp" width={390} height={1477} alt="Phone capture of the staff page for ticket number 1, shown from the Conversation heading down: the requester's message, a reply labelled Sent to the requester, and a yellow note labelled Internal note: staff only." className="[&_img]:block [&_img]:h-[520px] [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-line [&_img]:object-cover [&_img]:[object-position:50%_51.6%]" />
                </div>
              </div>
              <p className="mt-4 max-w-[60ch] text-[14px] leading-relaxed text-ink/80">
                A real capture of the running app (synthetic data): ticket #1 as staff see it. The dashed outline marks the yellow internal note, which the requester&apos;s portal never contains.
                <span className="md:hidden"> On a phone this window starts at the conversation; the whole capture is in the screens section.</span>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* problem */}
      <section aria-labelledby="problem-h" className="border-t-2 border-ink bg-ink px-4 py-16 text-cream sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className={`${KICK} text-coral-light`}>The problem</p>
          <h2 id="problem-h" className={`${H2} mt-2 max-w-[22ch]`}>The people filing requests must never see the team&apos;s notes</h2>
          <p className="mt-5 max-w-[64ch] text-[18px] leading-relaxed text-cream/90">{config.crm.problem}</p>
          <ul className="mt-12 grid gap-6 pb-2 md:grid-cols-3 md:pb-24">
            {PROMISES.map((p, i) => (
              <li key={p.n} className={p.up}>
                <Reveal delayMs={i * 90} className={`cubby h-full border-2 ${p.c} px-6 pb-7 pt-24 text-ink md:px-7`}>
                  <p className="font-display text-[56px] font-extrabold leading-none text-coral-ink/80" aria-hidden="true">{p.n}</p>
                  <h3 className="mt-3 font-display text-[24px] font-bold leading-tight">{p.h}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed">{p.t}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DeskTour />

      {/* screens */}
      <section id="screens" aria-labelledby="screens-h" className="scroll-mt-6 border-t-2 border-ink px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className={`${KICK} text-coral-ink`}>Real screens</p>
          <h2 id="screens-h" className={`${H2} mt-2 max-w-[18ch]`}>What the running app looks like</h2>
          <p className="mb-8 mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink/85">Seven pages, each captured on a desktop, a tablet and a phone. Pick a page and a size.</p>
          <Screens />
        </div>
      </section>

      {/* built */}
      <section id="built" aria-labelledby="built-h" className="scroll-mt-6 border-t-2 border-ink bg-paper px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className={`${KICK} text-sky-ink`}>How it is built</p>
          <h2 id="built-h" className={`${H2} mt-2 max-w-[20ch]`}>The boundary is in three places</h2>
          <p className="mb-8 mt-4 max-w-[64ch] text-[17px] leading-relaxed text-ink/85">
            Routes, the service layer and the database each enforce the same rules, so a bug in one is caught by another. Sessions use NextAuth v4 (JWT) and the role is read from the database on every request.
          </p>
          <Reveal><Architecture /></Reveal>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stack">
            {config.stack.map((s) => (
              <li key={s} className="rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 text-[14.5px] font-semibold">{s}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* verified */}
      <section id="verified" aria-labelledby="verified-h" className="scroll-mt-6 border-t-2 border-ink px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className={`${KICK} text-coral-ink`}>What was verified</p>
          <h2 id="verified-h" className={`${H2} mt-2 max-w-[20ch]`}>A fresh clone, a full gate</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[['39', 'integration tests', 'against a real PostgreSQL database built from the migrations'], ['22', 'end-to-end tests', 'in Chromium, with requester, manager and agent in separate browser contexts'], ['0', 'known vulnerabilities', 'reported by npm audit for the production dependency tree']].map(([n, h, t]) => (
              <Reveal key={h} className="rounded-3xl border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--accent-2)]">
                <p className="font-display text-[64px] font-extrabold leading-none">{n}</p>
                <p className="mt-2 font-display text-[19px] font-bold">{h}</p>
                <p className="mt-1 text-[15px] leading-snug text-ink/85">{t}</p>
              </Reveal>
            ))}
          </div>
          <dl className="mt-8 max-w-[90ch] space-y-5">
            {config.verified.map((v) => (
              <div key={v.label} className="rounded-2xl border-2 border-line bg-paper p-4">
                <dt className="font-display text-[17px] font-bold">{v.label}</dt>
                <dd className="mt-1 text-[15.5px] leading-relaxed text-ink/90">{v.value}</dd>
              </div>
            ))}
            <div className="rounded-2xl border-2 border-line bg-paper p-4">
              <dt className="font-display text-[17px] font-bold">Whole gate, as recorded</dt>
              <dd className="mt-1 text-[15.5px] leading-relaxed text-ink/90">20 checks passed and none failed. One informational check is marked blocked (an audit of the full dependency tree, including dev tooling, which has documented findings) and one was not run (no performance harness; the project did not require one).</dd>
            </div>
          </dl>
          <h3 className="mt-10 font-display text-[22px] font-bold">What the app implements</h3>
          <ul className="mt-3 max-w-[90ch] space-y-2 text-[16px] leading-relaxed">
            {config.implemented.map((x) => <li key={x} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-coral" />{x}</li>)}
          </ul>
        </div>
      </section>

      {/* limits */}
      <section id="limits" aria-labelledby="limits-h" className="scroll-mt-6 border-t-2 border-ink bg-coral-tint px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className={`${KICK} text-coral-ink`}>Honest limits</p>
          <h2 id="limits-h" className={`${H2} mt-2 max-w-[18ch]`}>What it does not do</h2>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {[
              ...config.limits,
              'Tested in Chromium only. Accessibility is automated (axe) plus keyboard-reachable controls, with no manual screen-reader pass.',
              'The tours on this page are a simplified in-page model of the ticket rules. They are not connected to the application, and no performance claim is made for the app.',
            ].map((x) => <li key={x} className="rounded-2xl border-2 border-ink bg-paper p-4 text-[16px] leading-relaxed">{x}</li>)}
          </ul>
        </div>
      </section>

      {/* links */}
      <section id="links" aria-labelledby="links-h" className="border-t-2 border-ink px-4 py-16 sm:px-8 md:py-20">
        <div className="mx-auto max-w-[1240px]">
          <h2 id="links-h" className="font-display text-[30px] font-extrabold tracking-tight">Where to go next</h2>
          <LinkRow config={config} className="mt-5 max-w-[80ch] space-y-3 text-[17px] leading-relaxed" linkClassName="inline-flex min-h-[44px] items-center font-bold text-coral-ink underline decoration-2 underline-offset-4" />
          <p className="mt-10 max-w-[80ch] text-[14px] leading-relaxed text-ink/80">
            {config.name} is a showcase page for {config.crm.appName}, an original CRM inspired by {config.crm.inspiredBy}; it is not affiliated with or endorsed by {config.crm.inspiredBy}. Every name, ticket and figure shown in the tours and screenshots is synthetic. {l.liveAppUrl ? '' : 'There is no login on this page because there is no hosted app.'}
          </p>
        </div>
      </section>
    </>
  );
}
