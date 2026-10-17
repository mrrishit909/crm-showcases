/**
 * The tour's books, computed in the page with integer cents (no floats for money).
 * Rules are the ones declared in apps/02-erpnext/ACCEPTANCE.md: USD cents, whole-unit quantities, flat tax rate rounded half up ONCE per
 * invoice on the subtotal, moving-average costing per product and warehouse (the last unit issued takes the remainder).
 */
export type Acct = '1000' | '1100' | '1300' | '2000' | '2100' | '3000' | '4000' | '5000';

export const ACCOUNTS: { code: Acct; name: string; type: string }[] = [
  { code: '1000', name: 'Cash', type: 'Asset' },
  { code: '1100', name: 'Accounts Receivable', type: 'Asset' },
  { code: '1300', name: 'Inventory', type: 'Asset' },
  { code: '2000', name: 'Sales Tax Payable', type: 'Liability' },
  { code: '2100', name: 'Stock Received Clearing', type: 'Liability' },
  { code: '3000', name: "Owner's Equity", type: 'Equity' },
  { code: '4000', name: 'Sales Revenue', type: 'Revenue' },
  { code: '5000', name: 'Cost of Goods Sold', type: 'Expense' },
];

/** Synthetic inputs, the same numbers as the CRM's README demo: 10 units received at 40.00, 3 sold at 100.00, 8.00% tax. */
export const RECEIVE_QTY = 10;
export const UNIT_COST = 4000;
export const SELL_QTY = 3;
export const UNIT_PRICE = 10000;
export const TAX_BPS = 800;

export interface Line { acct: Acct; dr: number; cr: number }
export interface State {
  step: number;
  qty: number;
  stockValue: number;
  sold: number;
  /** net debit per account (debits minus credits) */
  net: Record<Acct, number>;
  entries: { label: string; lines: Line[] }[];
  movements: number;
  order: 'none' | 'confirmed';
  fulfilled: number;
  invoiced: number;
  invoiceTotal: number;
  paid: number;
}

export const STEPS = [
  { id: 'receive', title: 'Receive 10 units', module: 'Inventory' },
  { id: 'convert', title: 'Win it, convert it', module: 'CRM to Sales' },
  { id: 'fulfill', title: 'Fulfill 3 units', module: 'Sales and Inventory' },
  { id: 'invoice', title: 'Invoice with tax', module: 'Sales and Ledger' },
  { id: 'pay', title: 'Take payment', module: 'Sales and Ledger' },
] as const;

const zero = (): Record<Acct, number> => ({ '1000': 0, '1100': 0, '1300': 0, '2000': 0, '2100': 0, '3000': 0, '4000': 0, '5000': 0 });

/** flat tax, rounded half up once on the invoice subtotal */
export const taxOn = (subtotal: number) => Math.floor((subtotal * TAX_BPS + 5000) / 10000);

/** moving-average cost of issuing `n` units: the last unit issued takes the remainder, so value never drifts. */
export const issueCost = (qty: number, value: number, n: number) => (n === qty ? value : Math.floor((value * n) / qty));

function post(s: State, label: string, lines: Line[]): State {
  const net = { ...s.net };
  for (const l of lines) net[l.acct] += l.dr - l.cr;
  return { ...s, net, entries: [...s.entries, { label, lines }] };
}

export function initial(): State {
  return { step: 0, qty: 0, stockValue: 0, sold: 0, net: zero(), entries: [], movements: 0, order: 'none', fulfilled: 0, invoiced: 0, invoiceTotal: 0, paid: 0 };
}

/** Apply step number `n` (1-based) to a state. Every step is deterministic, so replaying from zero always gives the same books. */
export function apply(s: State, n: number): State {
  const next = { ...s, step: n };
  if (n === 1) {
    const v = RECEIVE_QTY * UNIT_COST;
    return post({ ...next, qty: RECEIVE_QTY, stockValue: v, movements: s.movements + 1 }, 'Receive stock', [
      { acct: '1300', dr: v, cr: 0 },
      { acct: '2100', dr: 0, cr: v },
    ]);
  }
  if (n === 2) return { ...next, order: 'confirmed' };
  if (n === 3) {
    const cost = issueCost(s.qty, s.stockValue, SELL_QTY);
    return post({ ...next, qty: s.qty - SELL_QTY, stockValue: s.stockValue - cost, sold: SELL_QTY, fulfilled: SELL_QTY, movements: s.movements + 1 }, 'Fulfill at moving average', [
      { acct: '5000', dr: cost, cr: 0 },
      { acct: '1300', dr: 0, cr: cost },
    ]);
  }
  if (n === 4) {
    const sub = s.fulfilled * UNIT_PRICE;
    const tax = taxOn(sub);
    return post({ ...next, invoiced: s.fulfilled, invoiceTotal: sub + tax }, 'Issue invoice', [
      { acct: '1100', dr: sub + tax, cr: 0 },
      { acct: '4000', dr: 0, cr: sub },
      { acct: '2000', dr: 0, cr: tax },
    ]);
  }
  if (n === 5) {
    return post({ ...next, paid: s.invoiceTotal }, 'Record payment', [
      { acct: '1000', dr: s.invoiceTotal, cr: 0 },
      { acct: '1100', dr: 0, cr: s.invoiceTotal },
    ]);
  }
  return s;
}

export function stateAt(step: number): State {
  let s = initial();
  for (let i = 1; i <= step; i++) s = apply(s, i);
  return s;
}

export const totals = (s: State) => {
  let dr = 0;
  let cr = 0;
  for (const a of ACCOUNTS) {
    const n = s.net[a.code];
    if (n >= 0) dr += n;
    else cr -= n;
  }
  return { dr, cr };
};

export function money(cents: number) {
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${cents < 0 ? '-' : ''}${whole}.${String(abs % 100).padStart(2, '0')}`;
}

/** Self-check of the money path (run it with node: it throws if the arithmetic or the journey breaks). */
export function selfCheck() {
  const end = stateAt(5);
  const t = totals(end);
  const ok =
    end.qty === 7 && end.net['1100'] === 0 && t.dr === t.cr && taxOn(30000) === 2400 && end.invoiceTotal === 32400 &&
    end.net['5000'] === 12000 && end.net['1300'] === 28000 && end.stockValue === 28000 && end.net['1000'] === 32400 &&
    taxOn(1) === 0 && taxOn(63) === 5 && issueCost(10, 40000, 10) === 40000 &&
    [0, 1, 2, 3, 4, 5].every((n) => { const x = totals(stateAt(n)); return x.dr === x.cr; });
  if (!ok) throw new Error('ledger self-check failed');
  return true;
}
