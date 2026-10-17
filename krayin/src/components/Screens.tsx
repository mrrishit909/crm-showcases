'use client';
import { useEffect, useState } from 'react';
import { Shot, asset } from '@showcase/kit';

type Dev = 'desktop' | 'tablet' | 'mobile';
const SIZE: Record<Dev, [number, number]> = { desktop: [1440, 900], tablet: [768, 1024], mobile: [390, 844] };
const PAGES = [
  {
    id: 'routing',
    title: 'Routing',
    alt: {
      desktop: 'Keystone Routing page. A box titled How a new lead is assigned lists rule 10 for 1000 plus employees to Enterprise, 20 for territories NY, MA, CT to East, 30 for CA, WA, OR to West, then the fallback team East. Below are the three rules with Turn off, Edit and Delete buttons, a fallback team selector and the East, Enterprise and Sales team cards with Active and Pause controls.',
      tablet: 'Keystone Routing page at tablet width with the navigation sidebar. The assignment order, three rules with Turn off, Edit and Delete, the East fallback and team cards for East, Enterprise, Sales and West with Active and Pause controls.',
      mobile: 'Keystone Routing page on a phone. The assignment order, three rules each with Turn off, Edit and Delete buttons, and the fallback team selector, under a menu bar.',
    },
    cap: 'The routing console in plain language: three prioritized rules, the East fallback, and the teams with Pause per rep.',
  },
  {
    id: 'leads',
    title: 'Leads',
    alt: {
      desktop: 'Keystone Leads list as the workspace owner. Search and filter controls, Export CSV and New lead buttons, and a table of leads with company, contact, source, status, owner and team. Rows named Concurrent are owned by Ana Alvarez, Marta Manager and Eli Agent of the East team.',
      tablet: 'Keystone Leads list at tablet width. Export CSV and New lead buttons, filters, and a table of company, contact, source, status and owner. The table continues past the right edge in this capture.',
      mobile: 'Keystone Leads list on a phone. Export CSV and New lead buttons, search and filters, and the first rows of the table with company, contact, source and status. The status column is cut off at the right edge.',
    },
    cap: 'Leads as the owner sees them, with Export CSV. Rows named Concurrent come from the automated concurrency test.',
  },
  {
    id: 'lead',
    title: 'One lead',
    alt: {
      desktop: 'Keystone lead page for Northwind Foods, status converted, owner Marta Manager, team East, territory NY, 220 employees. A section titled Why it was assigned and who has had it quotes the rule: East territories, priority 20, territory in NY, MA, CT matched, next active rep, round robin. A timeline lists the status changes.',
      tablet: 'Keystone lead page at tablet width: Northwind Foods with its details, the routing decision and reason, and a timeline.',
      mobile: 'Keystone lead page on a phone: Northwind Foods, details, the assignment reason naming the East territories rule, and the start of the timeline.',
    },
    cap: 'The recorded decision: which rule matched and why this rep, kept next to the status timeline.',
  },
  {
    id: 'access',
    title: 'Access',
    alt: {
      desktop: 'Keystone Access page. A matrix of permission keys such as access.manage, audit.read, contact.create and lead.read with sensitive badges, and one dropdown per role for Analyst, Sales manager and Sales rep. The dropdowns show values like Not allowed, Allowed, Team records, Own records and Whole workspace, some clipped by the narrow select.',
      tablet: 'Keystone Access page at tablet width with the navigation sidebar and the start of the permission matrix.',
      mobile: 'Keystone Access page on a phone: the explanation and the permission list with the Analyst column visible; the next role column is cut off at the right edge.',
    },
    cap: 'Roles by permission with scopes. Some select values are clipped in the capture itself, left as recorded.',
  },
] as const;

export function Screens() {
  const [dev, setDev] = useState<Dev>('desktop');
  const [pid, setPid] = useState<(typeof PAGES)[number]['id']>('routing');
  // phones start on the phone screens (set after hydration so the static HTML stays identical)
  useEffect(() => { if (window.matchMedia('(max-width: 559px)').matches) setDev('mobile'); }, []);
  const [w, h] = SIZE[dev];
  const page = PAGES.find((x) => x.id === pid)!;
  const file = `${page.id}-${dev}-${w}x${h}.webp`;
  return (
    <div className="screens">
      <div className="seg" role="group" aria-label="Show the screens at">
        {(['desktop', 'tablet', 'mobile'] as Dev[]).map((d) => (
          <button key={d} type="button" aria-pressed={dev === d} onClick={() => setDev(d)}>
            {d === 'desktop' ? 'Desktop' : d === 'tablet' ? 'Tablet' : 'Phone'} <small className="mono">{SIZE[d][0]} x {SIZE[d][1]}</small>
          </button>
        ))}
      </div>
      <div className="stage" data-dev={dev}>
        <div className="stage-side">
          <div className="pages" role="group" aria-label="Screen">
            {PAGES.map((x) => (
              <button key={x.id} type="button" className="chip-btn" aria-pressed={pid === x.id} onClick={() => setPid(x.id)}>{x.title}</button>
            ))}
          </div>
          <p className="stage-cap" key={file}>{page.cap}</p>
          <a className="open" href={asset(`/shots/${file}`)}>Open at full size<span className="sr-only"> ({page.title}, {dev})</span></a>
          <p className="fine">Real screenshots of the running application with synthetic demo data, uncropped, captured as the workspace owner.</p>
        </div>
        <div className="stage-view" key={file}>
          <Shot src={file} alt={page.alt[dev]} width={w} height={h} />
        </div>
      </div>
    </div>
  );
}
