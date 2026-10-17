// Copied from apps/10-dolibarr/src/modules/registry.ts so this site builds on its own (the app source is private).
/**
 * The built-in module registry. Modules are defined here, in the repository, and nowhere else: there is no loader for uploaded or downloaded
 * code, and the catalogue table in the database (read-only to the app, written by migrations) must match this file (a test compares them).
 *
 * A module declares what it is (id, version), what it needs (dependencies), what it adds to the navigation, which permissions its API
 * requires, which API prefixes belong to it (the route guard), which settings it has, which events it handles and which handlers it
 * schedules. Nothing here runs by itself: the API pipeline, the pages, the event dispatcher and the worker all ask the database whether
 * the module is enabled for the workspace before touching anything of it.
 */
export type ModuleId = 'contacts' | 'inventory' | 'sales' | 'invoicing';

export interface SettingDef {
  key: string;
  label: string;
  type: 'int' | 'bool';
  default: number | boolean;
  min?: number;
  max?: number;
  help: string;
}
export interface ScheduledHandler {
  id: string;
  label: string;
  everySeconds: number;
}
export interface ModuleDef {
  id: ModuleId;
  name: string;
  version: string;
  description: string;
  dependsOn: ModuleId[];
  nav: { href: string; label: string }[];
  /** Capabilities its API exposes. The member role holds all of them; module administration itself is owner-only. */
  permissions: string[];
  /** Every path under /api/v1 that belongs to this module: the route guard rejects them all while it is off. */
  apiPrefixes: string[];
  settings: SettingDef[];
  /** Events it listens to. */
  events: string[];
  scheduled: ScheduledHandler[];
  /** Tables it owns, in an order that is safe to delete in (children first): used by export and by "delete the data". */
  tables: string[];
}

export const MODULES: Record<ModuleId, ModuleDef> = {
  contacts: {
    id: 'contacts',
    name: 'Contacts',
    version: '1.0.0',
    description: 'People and companies you do business with.',
    dependsOn: [],
    nav: [{ href: '/contacts', label: 'Contacts' }],
    permissions: ['contacts.read', 'contacts.write'],
    apiPrefixes: ['/contacts'],
    settings: [
      {
        key: 'requireEmail',
        label: 'Require an email address',
        type: 'bool',
        default: false,
        help: 'New contacts must have an email address.',
      },
    ],
    events: [],
    scheduled: [],
    tables: ['Contact'],
  },
  inventory: {
    id: 'inventory',
    name: 'Inventory',
    version: '1.0.0',
    description: 'Products, stock levels, stock movements and low-stock alerts.',
    dependsOn: [],
    nav: [{ href: '/products', label: 'Products and stock' }],
    permissions: ['inventory.read', 'inventory.write'],
    apiPrefixes: ['/products', '/stock-alerts'],
    settings: [
      {
        key: 'defaultLowStockAt',
        label: 'Default low-stock level',
        type: 'int',
        default: 5,
        min: 0,
        max: 100000,
        help: 'New products raise a low-stock alert at or below this level.',
      },
    ],
    events: ['order.confirmed'],
    scheduled: [{ id: 'inventory.low-stock', label: 'Raise and resolve low-stock alerts', everySeconds: 20 }],
    tables: ['StockAlert', 'StockMovement', 'Product'],
  },
  sales: {
    id: 'sales',
    name: 'Sales',
    version: '1.0.0',
    description: 'Sales orders for contacts; confirming an order reserves stock when Inventory is on.',
    dependsOn: ['contacts'],
    nav: [{ href: '/orders', label: 'Sales orders' }],
    permissions: ['sales.read', 'sales.write'],
    apiPrefixes: ['/orders'],
    settings: [
      {
        key: 'allowOversell',
        label: 'Allow confirming orders beyond the stock on hand',
        type: 'bool',
        default: false,
        help: 'Only matters while Inventory is on.',
      },
    ],
    events: [],
    scheduled: [],
    tables: ['SalesOrderLine', 'SalesOrder'],
  },
  invoicing: {
    id: 'invoicing',
    name: 'Invoicing',
    version: '1.0.0',
    description: 'Invoices from orders or by hand, with overdue reminders; lines use the Inventory catalogue.',
    dependsOn: ['contacts', 'sales', 'inventory'],
    nav: [{ href: '/invoices', label: 'Invoices' }],
    permissions: ['invoicing.read', 'invoicing.write'],
    apiPrefixes: ['/invoices'],
    settings: [
      {
        key: 'paymentTermsDays',
        label: 'Payment terms (days)',
        type: 'int',
        default: 14,
        min: 0,
        max: 365,
        help: 'Due date of a new invoice.',
      },
      {
        key: 'autoDraftInvoice',
        label: 'Draft an invoice when an order is confirmed',
        type: 'bool',
        default: false,
        help: 'An event handler: only runs while this module is on.',
      },
    ],
    events: ['order.confirmed'],
    scheduled: [{ id: 'invoicing.overdue-reminders', label: 'Record a reminder for each overdue invoice, once a day', everySeconds: 20 }],
    tables: ['InvoiceReminder', 'InvoiceLine', 'Invoice'],
  },
};

export const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
export const isModuleId = (s: string): s is ModuleId => s in MODULES;
export const get = (id: ModuleId) => MODULES[id];

/** Dependencies first. Throws on an unknown dependency or a cycle (a test runs this over the registry). */
export function activationOrder(mods: Record<string, { dependsOn: string[] }> = MODULES): string[] {
  const out: string[] = [];
  const state = new Map<string, 1 | 2>();
  const visit = (id: string, path: string[]) => {
    if (!(id in mods)) throw new Error(`Unknown module "${id}" (required by ${path.at(-1) ?? 'the registry'})`);
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) throw new Error(`Dependency cycle: ${[...path, id].join(' -> ')}`);
    state.set(id, 1);
    for (const d of mods[id]!.dependsOn) visit(d, [...path, id]);
    state.set(id, 2);
    out.push(id);
  };
  for (const id of Object.keys(mods)) visit(id, []);
  return out;
}

/** The modules that (directly or indirectly) need `id`. */
export function dependentsOf(id: ModuleId): ModuleId[] {
  const out = new Set<ModuleId>();
  const walk = (x: ModuleId) => {
    for (const m of MODULE_IDS) {
      if (!MODULES[m].dependsOn.includes(x) || out.has(m)) continue;
      out.add(m);
      walk(m);
    }
  };
  walk(id);
  return activationOrder().filter((m): m is ModuleId => out.has(m as ModuleId)) as ModuleId[];
}
