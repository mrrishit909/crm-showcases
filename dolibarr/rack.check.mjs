// Run: node showcases/dolibarr/rack.check.mjs  (Node 24 strips the types). Fails loudly if the tour's rules drift from the app's.
import assert from 'node:assert/strict';
import { apply, decide, fingerprint, request, SEED_ON, SEED_RECORDS } from './src/rack/model.ts';

const on = new Set(SEED_ON);
const refuse = decide(on, 'invoicing');
assert.equal(refuse.kind, 'refuse');
assert.equal(decide(new Set(['contacts', 'sales', 'inventory']), 'invoicing').kind, 'enable');
assert.equal(decide(new Set(['contacts']), 'invoicing').message, 'Invoicing needs Sales, Inventory to be enabled first. Enable them, then enable Invoicing.');
assert.equal(decide(new Set(['contacts', 'sales']), 'invoicing').message, 'Invoicing needs Inventory to be enabled first. Enable it, then enable Invoicing.');
assert.deepEqual(apply(on, refuse), on, 'a refusal changes nothing');

const all = new Set(['contacts', 'inventory', 'sales', 'invoicing']);
const review = decide(all, 'contacts');
assert.deepEqual(review.off, ['invoicing', 'sales', 'contacts'], 'dependents go off first');
assert.equal(decide(all, 'inventory').description, 'Invoicing depends on Inventory and will be switched off first.');
assert.equal(decide(all, 'invoicing').description, 'Nothing else depends on it.');
assert.deepEqual([...apply(all, decide(all, 'invoicing'))].sort(), ['contacts', 'inventory', 'sales']);

assert.equal(request(all, '/invoices').status, 200);
const denied = request(new Set(['contacts']), '/stock-alerts');
assert.equal(denied.status, 403);
assert.equal(denied.body.error.details.reason, 'module_disabled');
assert.equal(fingerprint('invoicing', SEED_RECORDS), fingerprint('invoicing', structuredClone(SEED_RECORDS)));
console.log('rack model checks: PASS');
