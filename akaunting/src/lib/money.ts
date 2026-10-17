/**
 * Integer-cent money for the product tour. Same rules the Ledgerleaf README states: every figure is rounded once, half up;
 * line total = quantity (3 decimals) x unit price, discount = subtotal x rate, tax = (subtotal - discount) x rate.
 * Quantities are held in thousandths, prices in cents, rates in basis points (hundredths of a percent). BigInt avoids float drift.
 */
const halfUp = (num: bigint, den: bigint): bigint => (2n * num + den) / (2n * den);

export const lineTotal = (qtyMilli: bigint, priceCents: bigint) => halfUp(qtyMilli * priceCents, 1000n);
export const ofRate = (cents: bigint, bp: bigint) => halfUp(cents * bp, 10000n);

const dec = (re: RegExp, s: string, scale: number): bigint | null => {
  const t = s.trim();
  if (!re.test(t)) return null;
  const [w, f = ''] = t.split('.');
  return BigInt(w + f.padEnd(scale, '0'));
};
/** "1.5" -> 1500n (thousandths), at most 3 decimals, greater than zero */
export const parseQty = (s: string) => {
  const v = dec(/^\d{1,6}(\.\d{1,3})?$/, s, 3);
  return v !== null && v > 0n ? v : null;
};
/** "33.33" -> 3333n (cents), at most 2 decimals, up to 9,999,999.99 */
export const parsePrice = (s: string) => dec(/^\d{1,7}(\.\d{1,2})?$/, s, 2);
/** "8" or "5.25" -> basis points, at most 2 decimals, 0 to 100 */
export const parseRate = (s: string) => {
  const v = dec(/^\d{1,3}(\.\d{1,2})?$/, s, 2);
  return v !== null && v <= 10000n ? v : null;
};

const group = (n: bigint) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** cents -> "$1,234.50" */
export const usd = (cents: bigint | number) => {
  const c = BigInt(cents);
  const a = c < 0n ? -c : c;
  return `${c < 0n ? '-' : ''}$${group(a / 100n)}.${(a % 100n).toString().padStart(2, '0')}`;
};
/** exact decimal text for a scaled integer, e.g. 49995000n at scale 6 -> "49.995" (never shorter than 2 decimals) */
export const exact = (n: bigint, scale: number) => {
  const s = n.toString().padStart(scale + 1, '0');
  const w = s.slice(0, -scale);
  const f = s.slice(-scale).replace(/0+$/, '').padEnd(2, '0');
  return `${group(BigInt(w))}.${f}`;
};
