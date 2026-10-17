/**
 * Synthetic ledger for the cash toggle. Every row is read off the real screenshots (invoices list, invoice detail, expenses list, dashboard)
 * of the Ledgerleaf demo company "Northfield Studio". Payment months come from the dashboard's month table; the one payment with an exact
 * date (Oct 12) comes from the invoice screen. Cents are integers.
 */
export const AS_OF = '2026-10-17'; // the date the dashboard screenshot was taken

export type Inv = { no: string; client: string; total: number; due: string };
export const invoices: Inv[] = [
  { no: 'INV-2026-00001', client: 'Harbor Bakery', total: 327240, due: '2026-09-27' },
  { no: 'INV-2026-00002', client: 'Juniper Health', total: 216486, due: '2026-11-04' },
  { no: 'INV-2026-00003', client: 'Pike Street Cycles', total: 120000, due: '2026-10-01' },
  { no: 'INV-2026-00004', client: 'Harbor Bakery', total: 69120, due: '2026-11-16' },
  { no: 'INV-2026-00005', client: 'Journey Co', total: 24300, due: '2026-10-31' },
];
/** six $1.00 invoices that the app's own end-to-end runs left in the screenshot database (shown only if the visitor asks) */
export const testInvoices: Inv[] = Array.from({ length: 6 }, (_, i) => ({ no: `test-${i + 1}`, client: 'End-to-end test invoice', total: 100, due: '2099-01-01' }));

export const payments: { inv: string; month: string; amount: number }[] = [
  { inv: 'INV-2026-00001', month: '2026-09', amount: 327240 },
  { inv: 'INV-2026-00002', month: '2026-10', amount: 100000 },
  { inv: 'INV-2026-00005', month: '2026-10', amount: 10000 },
];
export const expenses: { vendor: string; month: string; amount: number }[] = [
  { vendor: 'Fontworks', month: '2026-09', amount: 18900 },
  { vendor: 'Coworking Collective', month: '2026-09', amount: 42000 },
  { vendor: 'Printhouse Ltd', month: '2026-09', amount: 31250 },
  { vendor: 'Rail and Rooms', month: '2026-10', amount: 26480 },
  { vendor: 'Cloud Tools', month: '2026-10', amount: 7900 },
  { vendor: 'Paper Supply', month: '2026-10', amount: 4000 },
];

export const paidOf = (no: string) => payments.filter((p) => p.inv === no).reduce((a, p) => a + p.amount, 0);
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export const BUCKETS = ['Not yet due', '1-30 days overdue', '31-60 days overdue', '61-90 days overdue', '90+ days overdue'] as const;
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86400000;
/** index into BUCKETS by days past the due date as of `asOf` (due today counts as not yet due) */
export const bucketOf = (due: string, asOf: string) => {
  const d = day(asOf) - day(due);
  return d <= 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : d <= 90 ? 3 : 4;
};
/** unpaid balances of issued and partly paid invoices, grouped by age */
export function aged(list: Inv[], asOf: string) {
  const out = BUCKETS.map(() => ({ cents: 0, count: 0 }));
  for (const i of list) {
    const bal = i.total - paidOf(i.no);
    if (bal <= 0) continue;
    const b = out[bucketOf(i.due, asOf)];
    b.cents += bal;
    b.count += 1;
  }
  return out;
}
