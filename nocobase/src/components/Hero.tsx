'use client';
import { MotionConfig, motion } from 'motion/react';
import { Shot } from '@showcase/kit';
import { config } from '../site.config';

const threads = [
  { d: 'M60 0 V430', c: 'var(--accent)', delay: 0.1 },
  { d: 'M210 0 V250', c: 'var(--accent)', delay: 0.25 },
  { d: 'M610 0 V120', c: 'var(--accent)', delay: 0.4 },
  { d: 'M820 0 V330', c: 'var(--accent)', delay: 0.55 },
  { d: 'M940 0 V210', c: 'var(--accent)', delay: 0.7 },
];

export function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="top" className="relative overflow-hidden pb-16 pt-6 lg:pb-28 lg:pt-14">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true" fill="none">
          {threads.map((t) => (
            <motion.path key={t.d} d={t.d} stroke={t.c} strokeWidth="1.5" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: t.delay, ease: 'easeOut' }} />
          ))}
          <motion.path d="M0 470 C 260 420, 430 520, 1000 440" stroke="var(--accent-2)" strokeWidth="1.5" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, delay: 0.6, ease: 'easeInOut' }} />
        </svg>
        <div className="wrap relative">
          <p className="pick mb-6">Loom Atelier <span className="text-[color:var(--muted)]">inspired by {config.crm.inspiredBy}</span></p>
          <h1 id="top" className="h1 max-w-[16ch] md:max-w-[19ch] lg:max-w-none">
            Define your own data model in the browser and use it{' '}
            <span className="thread-under">
              a second later.
              <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true" fill="none">
                <motion.path d="M2 8 C 60 2, 120 12, 190 6 S 270 4, 298 7" stroke="var(--accent-2)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.9, ease: 'easeOut' }} />
              </svg>
            </span>
          </h1>
        </div>
        <div className="wrap relative mt-10 grid items-start gap-10 md:grid-cols-[1.25fr_1fr] md:gap-8 lg:mt-14 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div className="lg:pt-6">
            <p className="lead">Loom lets an administrator define collections and fields in the browser, then generates the forms, lists, filters and validation for them, with no source edit, migration or restart.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#bench" className="btn btn-primary btn-lg">Try the bench</a>
              <a href="#screens" className="btn btn-lg">See the real screens</a>
            </div>
            <p className="mono mt-8 text-[12px] text-[color:var(--muted)]">An original implementation. Not affiliated with {config.crm.inspiredBy}. All data on this page is synthetic.</p>
          </div>
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: [0.2, 0.7, 0.2, 1] }} className="relative mx-auto mt-4 w-full max-w-[360px] md:mt-0 md:max-w-none">
            <span className="tag">Real screen: field builder</span>
            <Shot className="mount md:hidden" src="builder-mobile-390x844.webp" width={390} height={844} alt="The Loom field builder on a phone: the Assets collection with Open data and Add field buttons, a note that it is a logical collection, and a table of fields with Serial number marked Required, Status, Purchase date and Price." caption="The same builder at 390 pixels wide, a real screenshot of the running app." />
            <Shot className="mount hidden md:block lg:hidden" src="data-tablet-768x1024.webp" width={768} height={1024} alt="The Loom Assets data page on a tablet: a filter bar with Field, Condition and Value controls, and a list of asset records with status badges, purchase dates, prices and companies." caption="The generated list and filter bar at 768 pixels, a real screenshot." />
            <Shot className="mount hidden lg:block" src="builder-desktop-1440x900.webp" width={1440} height={900} priority alt="The Loom field builder on a desktop: the Assets collection with a field table listing Serial number (required text), Status (select with In use, Spare, Retired), Purchase date, Price in US dollars and a Company relation, followed by a who-can-do-what panel and an append-only schema history." caption="The Assets collection in the real app: five fields, each with Edit, Rename and Archive, and six schema versions below." />
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
