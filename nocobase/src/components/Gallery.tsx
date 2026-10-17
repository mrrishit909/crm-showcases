import { Reveal, Shot } from '@showcase/kit';

type V = { file: string; w: number; h: number; alt: string };
const S = (file: string, w: number, h: number, alt: string): V => ({ file: `${file}.webp`, w, h, alt });

/** Tablet and phone variants of the same four screens (the desktop composition lives in page.tsx). Alt text describes only what is visible. */
const ITEMS = [
  { tag: 'Field builder', cap: 'Fields are metadata: label, API name, type and settings, each with Edit, Rename and Archive.',
    t: S('builder-tablet-768x1024', 768, 1024, 'The field builder on a tablet: the Assets collection, a note that it is a logical collection, and a table of five fields with their API names, types and settings, each with Edit, Rename and Archive buttons, then a who-can-do-what panel.'),
    m: S('builder-mobile-390x844', 390, 844, 'The field builder on a phone: Assets title, Open data and Add field buttons, a logical collection note, and a table of fields that runs past the right edge.') },
  { tag: 'Generated list', cap: 'The list and filter bar, generated from the Assets fields.',
    t: S('data-tablet-768x1024', 768, 1024, 'The Assets data page on a tablet: Field, Condition and Value filter controls over a list of asset records with status badges, purchase dates and prices.'),
    m: S('data-mobile-390x844', 390, 844, 'The Assets data page on a phone: Edit fields and New record buttons, stacked filter controls with a Save view button, and the start of the record list.') },
  { tag: 'Generated form', cap: 'The New record dialog: one input per field, Serial number marked required.',
    t: S('form-tablet-768x1024', 768, 1024, 'A New record dialog on a tablet with inputs for Serial number (required), Status, Purchase date, Price and Company, and Cancel and Save buttons.'),
    m: S('form-mobile-390x844', 390, 844, 'A New record dialog on a phone with full-width inputs for each field and stacked Save and Cancel buttons.') },
  { tag: 'Collections', cap: 'Four logical collections with API names, counts and schema versions.',
    t: S('collections-tablet-768x1024', 768, 1024, 'The Collections page on a tablet listing Assets, Companies, Contacts and Gadgets wyyuz with API names, field counts, record counts and schema versions.'),
    m: S('collections-mobile-390x844', 390, 844, 'The Collections page on a phone listing Assets, Companies, Contacts and Gadgets wyyuz with API names and field and record counts.') },
];

export function Gallery() {
  return (
    <>
      <div className="hidden gap-x-8 gap-y-14 md:grid md:grid-cols-2 lg:hidden">
        {ITEMS.map((i, k) => (
          <Reveal key={i.tag} className={`relative ${k % 2 ? 'mt-16' : ''}`}>
            <span className="tag">{i.tag}, 768</span>
            <Shot className="mount" src={i.t.file} width={i.t.w} height={i.t.h} alt={i.t.alt} caption={i.cap} />
          </Reveal>
        ))}
      </div>
      {/* a scrollable region must be keyboard focusable (axe scrollable-region-focusable) */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="snap-row md:hidden" role="region" aria-label="Phone screenshots, scroll sideways" tabIndex={0}>
        {ITEMS.map((i) => (
          <div key={i.tag} className="snap-item relative">
            <span className="tag">{i.tag}, 390</span>
            <Shot className="mount" src={i.m.file} width={i.m.w} height={i.m.h} alt={i.m.alt} caption={i.cap} />
          </div>
        ))}
      </div>
    </>
  );
}
