// Run: node src/lib/desk.check.mjs  (from showcases/idurar). Fails loudly if the journey rules or the requester projection break.
import assert from 'node:assert/strict';
import { apply, initialDesk, leakScan, requesterView, myWork, TOUR_NO } from './desk.ts';

const NOTE = 'Roller looks worn. There is a spare in the van.';
let d = initialDesk();
const run = (who, a, now = 0) => (d = apply(d, now, who, a));
const last = () => d.log.at(-1);

run('rita', { t: 'file' });
run('ana', { t: 'assign', no: TOUR_NO, to: 'eli' });
assert.equal(last().ok, false, 'an agent may not assign another agent');
run('marta', { t: 'assign', no: TOUR_NO, to: 'eli' });
run('ana', { t: 'move', no: TOUR_NO, to: 'IN_PROGRESS' });
assert.equal(last().ok, false, 'the other agent may not move the ticket');
run('marta', { t: 'move', no: TOUR_NO, to: 'RESOLVED', note: 'x' });
assert.match(last().text, /cannot go from open to resolved/);
run('eli', { t: 'move', no: TOUR_NO, to: 'IN_PROGRESS' });
run('eli', { t: 'say', visibility: 'INTERNAL', body: NOTE });
run('rita', { t: 'say', visibility: 'INTERNAL', body: 'x' });
assert.equal(last().ok, false, 'a requester cannot write an internal note');
run('ana', { t: 'say', visibility: 'PUBLIC', body: 'x' });
assert.equal(last().ok, false, 'the other agent cannot reply to the requester');
run('eli', { t: 'move', no: TOUR_NO, to: 'RESOLVED', note: '  ' });
assert.equal(last().ok, false, 'resolving needs a note');
run('eli', { t: 'move', no: TOUR_NO, to: 'RESOLVED', note: 'Replaced the roller.' });
run('eli', { t: 'move', no: TOUR_NO, to: 'REOPENED' });
assert.equal(last().ok, false, 'the assigned agent cannot reopen');
run('rita', { t: 'move', no: TOUR_NO, to: 'REOPENED', note: 'Jammed again.' });
assert.equal(requesterView(d).status, 'REOPENED');

const rv = JSON.stringify(requesterView(d));
assert.ok(!rv.includes(NOTE), 'the internal note must not be in the requester view');
assert.ok(!rv.includes('eli') && !rv.includes('Eli'), 'the assignee identity must not be in the requester view');
assert.deepEqual(leakScan(d).found, 0);
assert.ok(rv.includes('Jammed again.'));

// My work: overdue first, waiting suppresses overdue
const seeded = initialDesk();
assert.equal(myWork(seeded, 'eli', 0).items[0].ticket.no, 5);
assert.equal(myWork(seeded, 'ana', 0).items[0].task.id, 1);
const waiting = apply(seeded, 0, 'eli', { t: 'move', no: 5, to: 'WAITING' });
assert.equal(myWork(waiting, 'eli', 0).overdue, 0);
console.error('desk checks passed');
