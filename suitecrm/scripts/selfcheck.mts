// Smallest check that fails if the in-page models break. Run from the worktree root: node showcases/suitecrm/scripts/selfcheck.mts
import assert from 'node:assert/strict';
import { DEFAULT_DEF, REFUSED_EXAMPLES, generate, run, validate, type ReportDef } from '../src/lib/report-model.ts';
import { SAMPLE_CSV, check } from '../src/lib/import-model.ts';
import { SCENARIOS } from '../src/lib/workflow-model.ts';

// report: deterministic, valid default, group sums add up to the total, member scope sees less than owner
const a = generate();
const b = generate();
assert.deepEqual(a, b, 'generator is deterministic');
assert.ok(a.CONTACT.length >= 300 && a.OPPORTUNITY.length >= 200);
assert.deepEqual(validate(DEFAULT_DEF), []);
const r = run({ ...DEFAULT_DEF, limit: 500 }, a, 'owner');
assert.equal(r.groups.reduce((s, g) => s + g.values[0]!, 0), r.total[0]);
assert.equal(r.groups.reduce((s, g) => s + g.values[1]!, 0), r.total[1]);
assert.ok(run(DEFAULT_DEF, a, 'member:u-aria').matched < r.matched, 'member scope is narrower');
const win: ReportDef = { ...DEFAULT_DEF, filters: [{ field: 'stage', op: 'eq', value: 'WON' }], groupBy: [{ field: 'wonAt', bucket: 'quarter' }], timeRange: { field: 'wonAt', preset: 'last365' } };
assert.deepEqual(validate(win), []);
assert.ok(run(win, a, 'owner').matched > 0);
for (const ex of REFUSED_EXAMPLES) {
  assert.ok(validate(ex.def).length > 0, ex.label);
  assert.throws(() => run(ex.def, a, 'owner'));
}

// import: the README numbers for the sample file: 6 valid, 4 with errors, 1 repeated; start: 5 created, 1 skipped
const c = check(SAMPLE_CSV);
assert.deepEqual([c.valid, c.withErrors, c.repeated, c.created, c.skipped], [6, 4, 1, 5, 1]);

// workflow: every scenario ends with exactly one task, and the documented outcomes hold
for (const s of SCENARIOS) {
  const frames = [...s.frames, ...(s.afterRetry ?? [])];
  const end = frames.at(-1)!.state;
  if (s.id === 'skipped') assert.deepEqual([end.run, end.tasks, end.mails.length], ['SKIPPED', 0, 0]);
  else {
    assert.equal(end.tasks, 1, s.id);
    assert.equal(end.run, 'SUCCEEDED', s.id);
  }
}
const killed = SCENARIOS.find((s) => s.id === 'killed')!.frames.at(-1)!.state;
assert.equal(killed.steps[1].attempts, 2);
assert.equal(killed.mails.length, 2);
const dead = SCENARIOS.find((s) => s.id === 'retries')!.frames.at(-1)!.state;
assert.deepEqual([dead.run, dead.steps[1].status, dead.steps[1].attempts, dead.tasks], ['FAILED', 'DEAD', 5, 1]);
const win2 = SCENARIOS.find((s) => s.id === 'window')!.frames.at(-1)!.state;
assert.equal(win2.mails.filter((m) => m.messageId === win2.mails[0]!.messageId).length, 2);
console.log('selfcheck ok');
