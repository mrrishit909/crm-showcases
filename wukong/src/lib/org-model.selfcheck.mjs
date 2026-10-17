// Run: node src/lib/org-model.selfcheck.mjs (from showcases/wukong). Fails loudly if the visibility rule drifts from the app's documented rule.
import assert from 'node:assert/strict';
import { stdout } from 'node:process';
import { DEPTS, VIEWERS, visibleDepts, leadsSeen, explain } from './org-model.ts';

const count = (depts, id) => leadsSeen(depts, VIEWERS.find((v) => v.id === id)).length;
const base = { owner: 12, ceo: 11, sales: 10, emea: 6, amer: 3, legal: 1 };
for (const [id, n] of Object.entries(base)) assert.equal(count(DEPTS, id), n, `${id} sees ${n}`);

const set = (id, restricted) => DEPTS.map((d) => (d.id === id ? { ...d, restricted } : d));
assert.equal(count(set('sales', true), 'ceo'), 1, 'restricting Sales hides its whole branch from the CEO');
assert.equal(count(set('sales', true), 'sales'), 10, 'Sales members still see Sales');
assert.equal(count(set('legal', false), 'ceo'), 12, 'unrestricting Legal shows it to the CEO');
assert.equal(count(set('amer', true), 'sales'), 7, 'a manager loses a restricted child');
assert.equal(count(set('amer', true), 'amer'), 3, 'the restricted department keeps its own members');
assert.ok(!visibleDepts(DEPTS, VIEWERS[1]).has('legal'));
assert.match(explain(DEPTS, VIEWERS[1], 'legal').why, /Legal is restricted/);
stdout.write('org-model self-check: OK\n');
