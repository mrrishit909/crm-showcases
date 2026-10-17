'use client';
import { useEffect, useState } from 'react';
import { Shot, asset } from '@showcase/kit';
import manifest from '../../public/shots/manifest.json';

type Page = 'dashboard' | 'invoices' | 'invoice' | 'editor' | 'expenses';
type Device = 'desktop' | 'tablet' | 'mobile';

const PAGES: { id: Page; name: string; alt: string; caption: string }[] = [
  {
    id: 'dashboard',
    name: 'Cash dashboard',
    alt: 'The Ledgerleaf cash dashboard: four figure cards (invoiced $7,577.46, cash received $4,372.40, expenses $1,305.30, net cash $3,067.10), a month chart where only September and October have bars, a month table, and an aged-receivables row with $2,005.06 not yet due and $1,200.00 at 1 to 30 days overdue.',
    caption: 'Full-page capture. "Invoiced" is labelled "Not cash" and sits beside "Cash received" on purpose. The $7,577.46 and the $2,005.06 include six $1.00 invoices left by the app\'s own end-to-end tests; the cash toggle in the tour can include or leave them out.',
  },
  {
    id: 'invoices',
    name: 'Invoice list',
    alt: 'The Invoices list: a table of invoice numbers, clients, status pills, due dates, totals and balances. Statuses visible are Issued, Partially paid, Draft, Overdue and Paid.',
    caption: 'Search and status filter above a status-coloured table. INV-2026-00001 to 00004 and the draft are the demo seed; the six $1.00 "CSP refresh" rows and the Journey Co row come from the app\'s automated tests.',
  },
  {
    id: 'invoice',
    name: 'One invoice',
    alt: 'Invoice INV-2026-00002 for Juniper Health, status Partially paid: total $2,164.86, paid $1,000.00, balance $1,164.86; two lines, subtotal $2,110.00, discount 5% minus $105.50, tax 8% $160.36; one card payment of $1,000.00 on Oct 12 with a Reverse button; buttons Download PDF, Print view, Email invoice and Record payment.',
    caption: 'The invoice that the tour builder and the payment timeline reproduce. Download PDF and Print view render the stored snapshot.',
  },
  {
    id: 'editor',
    name: 'Invoice editor',
    alt: 'The New invoice form: client chooser, due date, discount and tax percentages, one empty line with quantity 1 and price 0.00, a notes box, subtotal, discount, tax and total all shown as dashes, and a disabled Save draft button.',
    caption: 'An empty draft. The line says it needs a description, a quantity of up to 3 decimals and a price of up to 2. The totals update live and use the same rounding as the server.',
  },
  {
    id: 'expenses',
    name: 'Expenses',
    alt: 'The Expenses list: six rows with date, vendor, category, amount and an Attach receipt button; one row has a receipt.png link. A footer line reads: total of the 6 matching expenses, $1,305.30.',
    caption: 'Money out, with category and optional receipts (PDF, PNG or JPEG up to 2 MB, checked by content). The Paper Supply row and its receipt come from an automated test; the other five are the seed expenses.',
  },
];
const DEVICES: { id: Device; name: string }[] = [{ id: 'desktop', name: 'Desktop' }, { id: 'tablet', name: 'Tablet' }, { id: 'mobile', name: 'Phone' }];

export function ScreenGallery() {
  const [page, setPage] = useState<Page>('invoice');
  const [device, setDevice] = useState<Device>('desktop');
  // start at the capture that matches the visitor's screen, so it is readable without panning (runs once after hydration)
  useEffect(() => {
    const w = window.innerWidth;
    setDevice(w <= 760 ? 'mobile' : w <= 1099 ? 'tablet' : 'desktop');
  }, []);
  const p = PAGES.find((x) => x.id === page)!;
  const m = manifest.find((x) => x.page === page && x.device === device)!;

  return (
    <div className="gallery">
      <div className="gal-controls">
        <div className="gal-pages" role="group" aria-label="Screen">
          {PAGES.map((x) => (
            <button key={x.id} type="button" className="chip" aria-pressed={page === x.id} onClick={() => setPage(x.id)}>{x.name}</button>
          ))}
        </div>
        <div className="gal-devices" role="group" aria-label="Device size">
          {DEVICES.map((d) => (
            <button key={d.id} type="button" className="chip" aria-pressed={device === d.id} onClick={() => setDevice(d.id)}>{d.name}</button>
          ))}
        </div>
      </div>
      {/* a scrollable region must be focusable so keyboard users can scroll it (axe: scrollable-region-focusable) */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className={`frame device-${device}`} tabIndex={0} role="region" aria-label={`${p.name}, ${device} capture. Scrolls if larger than the frame.`}>
        <Shot key={m.file} src={m.file} width={m.width} height={m.height} alt={`${p.alt} (${device} layout, captured at ${m.width} by ${m.height} pixels)`} />
      </div>
      <p className="cap"><strong>{p.name}, {device}, {m.width} x {m.height} px.</strong> {p.caption} <a href={asset(`/shots/${m.file}`)}>Open this capture at full size</a>.</p>
    </div>
  );
}
