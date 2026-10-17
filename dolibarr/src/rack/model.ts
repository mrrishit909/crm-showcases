/**
 * One data model for the whole tour: the app's own module registry (read-only import) plus a few synthetic records.
 * `decide` is the single pure function behind the refusal sentence, the reviewed cascade and the state change; the cables, the console,
 * the mock shell and the request panel all read what it returns. Nothing here talks to a server.
 */
import { MODULES, MODULE_IDS, dependentsOf, type ModuleId } from './registry.ts';

export { MODULES, MODULE_IDS };
export type { ModuleId };

export type On = ReadonlySet<ModuleId>;
export const SEED_ON: ModuleId[] = ['contacts', 'sales']; // the demo workspace starts with Contacts and Sales on

export const nameOf = (id: ModuleId) => MODULES[id].name;
const names = (ids: ModuleId[], sep = ', ') => ids.map(nameOf).join(sep);

export type Decision =
  | { kind: 'enable'; id: ModuleId }
  | { kind: 'refuse'; id: ModuleId; missing: ModuleId[]; message: string }
  | { kind: 'review'; id: ModuleId; cascade: ModuleId[]; off: ModuleId[]; description: string; handlers: string[] };

/** Flip request for one module: switching on is checked against its prerequisites, switching off yields the reviewed cascade. */
export function decide(on: On, id: ModuleId): Decision {
  if (!on.has(id)) {
    const missing = MODULES[id].dependsOn.filter((d) => !on.has(d));
    if (!missing.length) return { kind: 'enable', id };
    // the sentence is the one the app returns (apps/10-dolibarr/src/server/services/modules.ts)
    const message = `${nameOf(id)} needs ${names(missing)} to be enabled first. Enable ${missing.length > 1 ? 'them' : 'it'}, then enable ${nameOf(id)}.`;
    return { kind: 'refuse', id, missing, message };
  }
  const cascade = dependentsOf(id).filter((d) => on.has(d));
  const off = [...cascade].reverse().concat(id); // dependents first, as the app applies them
  const description = cascade.length
    ? `${names(cascade, ' and ')} depend${cascade.length === 1 ? 's' : ''} on ${nameOf(id)} and will be switched off first.`
    : 'Nothing else depends on it.';
  return { kind: 'review', id, cascade, off, description, handlers: off.flatMap((m) => MODULES[m].scheduled.map((h) => h.label)) };
}

/** The state after a decision is applied (a refusal changes nothing). */
export function apply(on: On, d: Decision): Set<ModuleId> {
  const next = new Set(on);
  if (d.kind === 'enable') next.add(d.id);
  if (d.kind === 'review') d.off.forEach((m) => next.delete(m));
  return next;
}

/* ---------- synthetic records: the demo company's headline records, independent of the switches ---------- */
export interface Invoice { no: number; contact: string; text: string; amount: string; status: 'Issued' | 'Draft' }
export interface Records {
  contacts: { name: string; email: string }[];
  products: { name: string; price: string }[];
  orders: { no: number; contact: string; status: 'Confirmed' | 'Draft'; total: string }[];
  invoices: Invoice[];
}
export const SEED_RECORDS: Records = {
  contacts: [
    { name: 'Harbor Bakery', email: 'office@harborbakery.test' },
    { name: 'Juniper Health', email: 'admin@juniperhealth.test' },
    { name: 'Orchard & Co', email: 'hello@orchardco.test' },
    { name: 'Pike Street Cycles', email: 'pay@pikecycles.test' },
  ],
  products: [
    { name: 'Espresso beans, 1 kg', price: '$24.00' },
    { name: 'Paper cups, 100 pack', price: '$6.50' },
    { name: 'Milk frother', price: '$39.00' },
    { name: 'Descaler, 500 ml', price: '$11.00' },
    { name: 'Gift box, small', price: '$8.00' },
  ],
  orders: [
    { no: 2, contact: 'Juniper Health', status: 'Draft', total: '$39.00' },
    { no: 1, contact: 'Harbor Bakery', status: 'Confirmed', total: '$170.00' },
  ],
  invoices: [
    { no: 2, contact: 'Pike Street Cycles', text: 'Workshop consulting, 3 hours', amount: '$285.00', status: 'Issued' },
    { no: 1, contact: 'Harbor Bakery', text: 'Order #1', amount: '$170.00', status: 'Issued' },
  ],
};
/** Hand-made invoices the visitor can add during the tour (fictional, in this order). */
export const NEW_INVOICES: Omit<Invoice, 'no'>[] = [
  { contact: 'Orchard & Co', text: 'Descaler, 500 ml x 2', amount: '$22.00', status: 'Draft' },
  { contact: 'Juniper Health', text: 'Milk frother x 1', amount: '$39.00', status: 'Draft' },
  { contact: 'Harbor Bakery', text: 'Paper cups, 100 pack x 10', amount: '$65.00', status: 'Draft' },
];

const OWNED: Record<ModuleId, keyof Records> = { contacts: 'contacts', inventory: 'products', sales: 'orders', invoicing: 'invoices' };
const NOUN: Record<ModuleId, [string, string]> = { contacts: ['contact', 'contacts'], inventory: ['product', 'products'], sales: ['order', 'orders'], invoicing: ['invoice', 'invoices'] };
export const ownedRecords = (id: ModuleId, r: Records) => r[OWNED[id]];
export const countLabel = (id: ModuleId, r: Records) => {
  const n = ownedRecords(id, r).length;
  return `${n} ${NOUN[id][n === 1 ? 0 : 1]}`;
};
/** What a module owns, frozen as text so "unchanged" is a real comparison, not a claim. */
export const fingerprint = (id: ModuleId, r: Records) => JSON.stringify(ownedRecords(id, r));

/* ---------- the API as the route guard answers it ---------- */
export const ENDPOINTS = MODULE_IDS.flatMap((m) => MODULES[m].apiPrefixes.map((path) => ({ path, module: m })));
export function request(on: On, path: string) {
  const ep = ENDPOINTS.find((e) => e.path === path)!;
  if (on.has(ep.module)) return { status: 200 as const, module: ep.module };
  const name = nameOf(ep.module);
  return {
    status: 403 as const,
    module: ep.module,
    // the shape of ApiError('forbidden', ...) as errorBody() renders it in the app
    body: { error: { code: 'forbidden', message: `The ${name} module is not enabled for this workspace`, details: { reason: 'module_disabled', module: ep.module, name }, requestId: 'synthetic' } },
  };
}
