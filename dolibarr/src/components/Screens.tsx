'use client';
import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Shot } from '@showcase/kit';
import manifest from '../../public/shots/manifest.json';

const SCREENS = [
  {
    page: 'modules', label: 'Modules',
    alt: 'The Modules page of the app with four module cards. Contacts and Sales are On. Inventory and Invoicing are Off, with badges reading 12 records kept and 5 records kept. The Needs line of Invoicing lists Inventory as off, in red.',
    caption: 'Modules, the switchboard. Each card says what the module needs and what needs it, and offers Switch on or Switch off. The two Off modules carry "records kept" badges (12 and 5): the app counts every row in the tables a module owns, which is why the numbers are larger than the 5 products and 2 invoices the demo company holds.',
  },
  {
    page: 'dashboard', label: 'Dashboard',
    alt: 'The dashboard of the app: 2 of 4 modules are switched on. Contacts and Sales have Open links. Inventory reads "Off, keeping 12 record(s)" and Invoicing reads "Off, keeping 5 record(s)".',
    caption: 'Dashboard of the demo workspace Brightside Trading. Modules that are on link to their pages; modules that are off link nowhere and say what they are keeping.',
  },
  {
    page: 'contacts', label: 'Contacts',
    alt: 'The Contacts page listing four contacts with name, email, phone and company, above a search box and next to a New contact button.',
    caption: 'Contacts, a module that is on: four fictional contacts whose addresses end in .test, with a search box and a New contact button.',
  },
  {
    page: 'orders', label: 'Sales orders',
    alt: 'The Sales orders page with Order #2 for Juniper Health (Draft, $39.00) and Order #1 for Harbor Bakery (Confirmed, $170.00). The subtitle says Inventory is off, so order lines are free text and confirming an order touches no stock.',
    caption: 'Sales orders while Inventory is off. The page says so in its subtitle: order lines are free text and confirming an order touches no stock.',
  },
  {
    page: 'order', label: 'One order',
    alt: 'Order #1 for Harbor Bakery: confirmed, total $170.00, note "Weekly delivery", invoices "#1 (issued)", with two lines, Espresso beans 1 kg and Paper cups 100 pack.',
    caption: 'Order #1 still lists invoice #1 (issued) in its summary while Invoicing is off: the records are kept, even though the Invoices page is closed.',
  },
  {
    page: 'invoices-off', label: 'Invoices, off',
    alt: 'The Invoices page while Invoicing is off: a card titled "Invoicing is switched off" explaining that the module is not enabled, that its pages and API are closed and that its data is kept, with an Open Modules link.',
    caption: 'The Invoices page with Invoicing off: the explanation the app renders instead of the page. Its API answers 403 module_disabled at the same time.',
  },
  {
    page: 'audit', label: 'Audit log',
    alt: 'The Module audit log table with seven rows by Olivia Owner. From newest: disabled inventory, disabled invoicing, setting invoicing, enabled invoicing, enabled sales, enabled inventory, enabled contacts, each with a small JSON detail.',
    caption: 'Module audit log. These seven rows are the demo seed script’s own set-up: it switches all four modules on, sets payment terms to 14 days, then switches Invoicing and Inventory off, all within one minute. They are not hand-made changes, and the contents of every capture match what that script creates, so none shows rows left by the app’s end-to-end tests.',
  },
];

const dims = (page: string, device: string) => manifest.find((m) => m.page === page && m.device === device)!;

export function Screens() {
  const [i, setI] = useState(0);
  const s = SCREENS[i];
  const variants = [['d', 'desktop'], ['t', 'tablet'], ['m', 'mobile']] as const;
  return (
    <MotionConfig reducedMotion="user">
      <div className="screens">
        <ul className="screens__pick" aria-label="Choose a screen">
          {SCREENS.map((x, n) => (
            <li key={x.page}>
              <button type="button" aria-pressed={n === i} onClick={() => setI(n)}>
                <span className="mono" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                {x.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="screens__stage">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={s.page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              {variants.map(([k, device]) => {
                const m = dims(s.page, device);
                return <Shot key={k} className={`monitor monitor--${k}`} src={m.file} width={m.width} height={m.height} alt={s.alt} caption={s.caption} />;
              })}
            </motion.div>
          </AnimatePresence>
          <p className="screens__note">Real captures of the running app, demo workspace Brightside Trading, fictional data. Shown whole: this site does not crop them.</p>
        </div>
      </div>
    </MotionConfig>
  );
}
