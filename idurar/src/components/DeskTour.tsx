'use client';
import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import Journey from './Journey';
import MyWork from './MyWork';
import { apply, initialDesk, type Action, type PersonId } from '../lib/desk';

const H2 = 'font-display text-[clamp(30px,4.6vw,54px)] font-bold leading-[1.05] tracking-[-0.01em]';

/** One state object feeds both interactive sections, so the journey and My work always agree. */
export default function DeskTour() {
  const [d, setD] = useState(initialDesk);
  const [now, setNow] = useState(0);
  const onAct = (actor: PersonId, a: Action) => setD((prev) => apply(prev, now, actor, a));
  return (
    <MotionConfig reducedMotion="user">
      <section id="journey" aria-labelledby="journey-h" className="scroll-mt-6 border-t-2 border-ink px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className="font-display text-[14px] font-bold uppercase tracking-[0.16em] text-coral-ink">The defining workflow</p>
          <h2 id="journey-h" className={`${H2} mt-2 max-w-[18ch]`}>Work one ticket from filing to resolution</h2>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink/85">
            A requester files, a manager assigns, an agent works it, leaves an internal note and resolves it. Below, the staff view and the requester view are built from the same data. Only one of them is allowed to see the note.
          </p>
          <div className="mt-8">
            <Journey d={d} now={now} onAct={onAct} onReset={() => { setD(initialDesk()); setNow(0); }} />
          </div>
        </div>
      </section>
      <section id="mywork" aria-labelledby="mywork-h" className="scroll-mt-6 border-t-2 border-ink bg-paper px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <p className="font-display text-[14px] font-bold uppercase tracking-[0.16em] text-sky-ink">My work</p>
          <h2 id="mywork-h" className={`${H2} mt-2 max-w-[20ch]`}>Everything assigned to you, overdue first</h2>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink/85">
            Tickets and tasks in one list, with the overdue ones on top. The seeded rows are the app&apos;s demo company; the clock is yours to move.
          </p>
          <div className="mt-8">
            <MyWork d={d} now={now} setNow={setNow} onAct={onAct} />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
