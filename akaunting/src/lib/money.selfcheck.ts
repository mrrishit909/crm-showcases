// Run: node src/lib/money.selfcheck.ts   (Node 24 strips the types). Silent on success, throws on failure. Pins the figures the tour quotes from the CRM's own record.
import assert from 'node:assert/strict';
// @ts-expect-error Node needs the extension, the bundler config does not
import { lineTotal, ofRate, parseQty, parsePrice, usd } from './money.ts';

const calc = (lines: [string, string][], disc: bigint, tax: bigint) => {
  const sub = lines.reduce((a, [q, p]) => a + lineTotal(parseQty(q)!, parsePrice(p)!), 0n);
  const d = ofRate(sub, disc);
  const t = ofRate(sub - d, tax);
  return { sub, d, t, total: sub - d + t };
};
// INV-2026-00002 as shown in the real screenshot: $2,110.00 - $105.50 + $160.36 = $2,164.86
assert.deepEqual(calc([['2', '950.00'], ['1.5', '140.00']], 500n, 800n), { sub: 211000n, d: 10550n, t: 16036n, total: 216486n });
// README / e2e journey: 1.5 x 33.33 = 49.995 rounds half up to 50.00
assert.equal(lineTotal(1500n, 3333n), 5000n);
// payments.test: 12,345 cents + 8% = 13,333
assert.equal(calc([['1', '123.45']], 0n, 800n).total, 13333n);
assert.equal(usd(320506), '$3,205.06');
