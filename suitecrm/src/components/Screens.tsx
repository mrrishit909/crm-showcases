'use client';
import { useState } from 'react';
import { Shot } from '@showcase/kit';

interface Item {
  id: string;
  tab: string;
  title: string;
  d: [string, number, number];
  m: [string, number, number];
  alt: string;
  caption: string;
}
const ITEMS: Item[] = [
  { id: 'dashboard', tab: 'Dashboard', title: 'Dashboard', d: ['dashboard-desktop-1440x900.webp', 1440, 900], m: ['dashboard-mobile-390x844.webp', 390, 1471],
    alt: 'Meridian dashboard for the demo company Meridian Supply Co.: five count tiles, a bar chart and table of the pipeline by stage with a total of 36, and an automation strip of four zero counters.',
    caption: 'The dashboard of the seeded demo company, Meridian Supply Co.: 14 accounts, 90 contacts, 24 open opportunities, a $1,276,508.49 open pipeline and 0 open tasks; a pipeline-by-stage chart and table with a total of 36; and an automation strip with 0 events waiting, 0 jobs, 0 dead letters and 0 workflow runs.' },
  { id: 'report-builder', tab: 'Report builder', title: 'New report', d: ['report-builder-desktop-1440x900.webp', 1440, 900], m: ['report-builder-mobile-390x844.webp', 390, 858],
    alt: 'The New report form: Report on, Filters, Time range, Group by, Measures, then Run report and Save report, with a note that there is no free-form query.',
    caption: 'New report: Report on, Filters, Time range, Group by (up to two) and Measures, then Run report and Save report. The page says there is no free-form query: every field, filter and measure comes from a fixed catalogue.' },
  { id: 'report', tab: 'A saved report', title: 'Pipeline by stage and region', d: ['report-desktop-1440x900.webp', 1440, 1457], m: ['report-mobile-390x844.webp', 390, 1459],
    alt: 'A saved report called Pipeline by stage and region with a Computed badge, a bar chart of stage and region groups, a table of counts and amounts and a total row.',
    caption: 'A saved report, Pipeline by stage and region (version 1): one bar per stage and region pair, a table of counts and amounts, and a total of 36 opportunities and $1,781,591.02. The badge says Computed, ran in 8 ms; the header offers Recompute, Export CSV and Edit.' },
  { id: 'workflows', tab: 'Workflows', title: 'Workflows', d: ['workflows-desktop-1440x900.webp', 1440, 900], m: ['workflows-mobile-390x844.webp', 390, 844],
    alt: 'The workflow list with one active workflow, Big deal onboarding, version 1, and its two actions.',
    caption: 'The workflow list: one active workflow, Big deal onboarding, version 1, triggered by opportunity.won, with its two actions (create a task, e-mail the workspace owners) and no runs yet.' },
  { id: 'workflow', tab: 'One workflow', title: 'Big deal onboarding', d: ['workflow-desktop-1440x900.webp', 1440, 900], m: ['workflow-mobile-390x844.webp', 390, 844],
    alt: 'The Big deal onboarding workflow page: its definition, one version and an empty latest-runs panel that says No runs yet.',
    caption: 'The workflow page: when opportunity.won, only if amount is greater than $50,000, then create a task and e-mail the workspace owners. One version (v1) and no runs, because this capture was taken before any test data was created.' },
  { id: 'queue', tab: 'Events and jobs', title: 'Events and jobs', d: ['queue-desktop-1440x900.webp', 1440, 1186], m: ['queue-mobile-390x844.webp', 390, 2362],
    alt: 'The Events and jobs page: six counters, a status filter, an empty jobs list and a table of the latest outbox events.',
    caption: 'Events and jobs: counters for events waiting, queued, running, succeeded and cancelled jobs and dead letters (all 0 here), a status filter, an empty job list, and the latest outbox events, each Dispatched and marked as seeded history that was not dispatched to workflows.' },
  { id: 'opportunities', tab: 'Opportunities', title: 'Opportunities', d: ['opportunities-desktop-1440x900.webp', 1440, 1395], m: ['opportunities-mobile-390x844.webp', 390, 3865],
    alt: 'The opportunities list with stage badges, amounts, close dates and a row of stage buttons for each open opportunity.',
    caption: 'Opportunities: stage badges, amounts, close dates and per-row stage buttons (Prospect, Qualified, Proposal, Won, Lost; closed rows say Closed). The page says winning an opportunity writes an event in the same database transaction.' },
  { id: 'import-wizard', tab: 'Import', title: 'New import', d: ['import-wizard-desktop-1440x900.webp', 1440, 900], m: ['import-wizard-mobile-390x844.webp', 390, 844],
    alt: 'Step 1 of the import wizard: choose a CSV file, with limits and a link to a sample file.',
    caption: 'Step 1 of the import wizard: choose a CSV file, up to 1 MB and 5,000 rows with a header row, with a link to a sample with good and bad rows. The page says nothing is imported until step 3.' },
  { id: 'contacts', tab: 'Contacts', title: 'Contacts', d: ['contacts-desktop-1440x900.webp', 1440, 1165], m: ['contacts-mobile-390x844.webp', 390, 2029],
    alt: 'The contacts list with search, a source filter, a sort order, Export CSV and New contact, and 25 rows.',
    caption: 'Contacts: search by name or e-mail, a source filter and sort order, Export CSV and New contact. The page notes that pages are keyset-paginated, so page 400 costs the same as page 1; 25 shown, more available.' },
];

export function Screens() {
  const [id, setId] = useState(ITEMS[0]!.id);
  const it = ITEMS.find((x) => x.id === id)!;
  return (
    <div className="scr">
      <div className="scr__tabs" role="group" aria-label="Choose a screen">
        {ITEMS.map((x) => (
          <button key={x.id} type="button" className="scr__tab" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.tab}</button>
        ))}
      </div>
      <div className="scr__stage" key={it.id}>
        <div className="scr__desk">
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the frame scrolls long captures, so it must be focusable */}
          <div className="frame frame--desk" tabIndex={0} role="region" aria-label={`${it.title}, desktop capture, scrollable`}>
            <Shot src={it.d[0]} width={it.d[1]} height={it.d[2]} alt={it.alt} />
          </div>
        </div>
        <div className="scr__phone">
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the frame scrolls long captures, so it must be focusable */}
          <div className="frame frame--phone" tabIndex={0} role="region" aria-label={`${it.title}, mobile capture, scrollable`}>
            <Shot src={it.m[0]} width={it.m[1]} height={it.m[2]} alt={`Mobile capture, 390 pixels wide, of the same screen (${it.title}): a top bar with a menu button replaces the side navigation and the content stacks in one column.`} />
          </div>
          <p className="scr__cap scr__cap--m">The same screen at 390 px wide: a top bar with a menu button replaces the side navigation and the content stacks in one column. Scroll inside the frame for the full capture.</p>
        </div>
      </div>
      <p className="scr__cap scr__cap--main">{it.caption}</p>
      <p className="scr__note">All captures are real screenshots of the running app (not mock-ups). The responsive captures were taken before any test data existed, so they show the seeded demo company, Meridian Supply Co., with workflow history empty.</p>
    </div>
  );
}
