'use client';
import { AnimatePresence, motion } from 'motion/react';
import { MODULES, MODULE_IDS, NEW_INVOICES, countLabel, nameOf, type ModuleId, type On, type Records } from '../rack/model';

export type PageId = 'dashboard' | ModuleId;
export const pagePath = (p: PageId) => (p === 'dashboard' ? '/' : MODULES[p].nav[0].href);

function Table({ head, rows, cls = '' }: { head: string[]; rows: string[][]; cls?: string }) {
  return (
    <table className={`shell__table ${cls}`}>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

function Page({ page, on, records, onNewInvoice }: { page: PageId; on: On; records: Records; onNewInvoice: () => void }) {
  if (page === 'dashboard')
    return (
      <>
        <h4>Dashboard</h4>
        <p className="shell__sub">{on.size} of 4 modules are switched on for this workspace.</p>
        <ul className="shell__cards">
          {MODULE_IDS.map((m) => (
            <li key={m} data-on={on.has(m)}>
              <strong>{nameOf(m)}</strong>
              <span>{on.has(m) ? 'On' : `Off, keeping ${countLabel(m, records)}`}</span>
            </li>
          ))}
        </ul>
      </>
    );
  if (!on.has(page))
    // the page-level guard of the app renders an explanation instead of the module's content
    return (
      <div className="shell__off">
        <h4>{nameOf(page)} is switched off</h4>
        <p>The {nameOf(page)} module is not enabled for this workspace, so its pages and its API are closed. Switch it on under Modules. Its data, if any, is kept.</p>
      </div>
    );
  const more = NEW_INVOICES.length - (records.invoices.length - 2);
  if (page === 'contacts') return <><h4>Contacts</h4><Table head={['Name', 'Email']} rows={records.contacts.map((c) => [c.name, c.email])} /></>;
  if (page === 'inventory') return <><h4>Products and stock</h4><Table head={['Product', 'Price']} rows={records.products.map((p) => [p.name, p.price])} /></>;
  if (page === 'sales') return <><h4>Sales orders</h4><Table head={['Order', 'Contact', 'Status', 'Total']} rows={records.orders.map((o) => [`#${o.no}`, o.contact, o.status, o.total])} /></>;
  return (
    <>
      <div className="shell__bar">
        <h4>Invoices</h4>
        <button type="button" className="btn btn--small" onClick={onNewInvoice} disabled={more <= 0}>{more > 0 ? 'New invoice' : 'No more sample invoices'}</button>
      </div>
      <Table cls="shell__table--inv" head={['No.', 'Contact', 'For', 'Amount', 'Status']} rows={records.invoices.map((i) => [`#${i.no}`, i.contact, i.text, i.amount, i.status])} />
    </>
  );
}

/** A mock of the app's navigation and pages. The menu is built from the registry's `nav` of the modules that are on. */
export function Shell({ on, records, page, setPage, onNewInvoice }: { on: On; records: Records; page: PageId; setPage: (p: PageId) => void; onNewInvoice: () => void }) {
  const off = page !== 'dashboard' && !on.has(page);
  const links: { id: PageId; label: string }[] = [{ id: 'dashboard', label: 'Dashboard' }, ...MODULE_IDS.filter((m) => on.has(m)).map((m) => ({ id: m as PageId, label: MODULES[m].nav[0].label }))];
  return (
    <div className="shell">
      <div className="shell__top">
        <span className="shell__brand">Mock app</span>
        <span className="shell__path mono" aria-label="Address">{pagePath(page)}</span>
      </div>
      <div className="shell__cols">
        <nav className="shell__nav" aria-label="Mock application menu">
          <ul>
            <AnimatePresence initial={false}>
              {links.map((l) => (
                <motion.li key={l.id} layout="position" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.25 }}>
                  <button type="button" aria-current={page === l.id ? 'page' : undefined} onClick={() => setPage(l.id)}>{l.label}</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <p className="shell__admin">Module switches live on the rack.</p>
        </nav>
        <div className="shell__page">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${page}-${on.has(page as ModuleId)}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Page page={page} on={on} records={records} onNewInvoice={onNewInvoice} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      {off ? <p className="shell__note">The address bar still points at {pagePath(page)}: the menu item is gone and a direct visit gets the explanation above.</p> : null}
    </div>
  );
}
