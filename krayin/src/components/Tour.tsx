'use client';
import { useState, type ReactNode } from 'react';
import { Reveal } from '@showcase/kit';
import { ApiProbe, LeadsDesk, Matrix, RoleTabs } from './Access';
import { Simulator } from './Simulator';
import type { RoleId } from '../lib/model';

function Step({ n, title, children, intro }: { n: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section className="step" aria-labelledby={`step-${n}`}>
      <Reveal className="step-head">
        <span className="step-n mono" aria-hidden="true">{n}</span>
        <div>
          <h3 id={`step-${n}`}>{title}</h3>
          <p>{intro}</p>
        </div>
      </Reveal>
      {children}
    </section>
  );
}

export function Tour() {
  const [role, setRole] = useState<RoleId>('rep');
  return (
    <div className="tour">
      <Step n="1" title="Two teams, a territory rule, then leads" intro="Edit the lead, turn a rule off or pause a rep. The trail above the rules is a dry run, like the app's Try it. Submit sends the lead through the same decision and moves the round-robin cursor.">
        <Simulator />
      </Step>
      <Step n="2" title="The same nine leads, seen by three people" intro="Pick who is signed in. Rows, buttons and navigation come from that role's grants, and the box under the list says what was withheld and which permission it needed.">
        <RoleTabs role={role} onRole={setRole} />
        <LeadsDesk role={role} />
      </Step>
      <Step n="3" title="The permission matrix, one cell at a time" intro="Twenty-six permissions, three system roles. Choose a row, and the lens shows what that grant reaches in practice. The three role buttons here are the same ones as above.">
        <Matrix role={role} onRole={setRole} />
      </Step>
      <Step n="4" title="Then try to go around the screen" intro="Hiding a button is not security. Send a request straight to the API as the chosen person. The answer comes from the same order of checks the server uses.">
        <ApiProbe role={role} onRole={setRole} />
      </Step>
    </div>
  );
}
