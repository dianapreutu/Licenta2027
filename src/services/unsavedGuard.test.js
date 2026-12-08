// Teste pentru unsavedGuard.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { setUnsavedGuard, canLeave } from './unsavedGuard.js';

test('fără paznic se poate pleca', async () => {
  setUnsavedGuard(null);
  assert.equal(await canLeave(), true);
});

test('paznicul care refuză oprește plecarea', async () => {
  setUnsavedGuard(() => false);
  assert.equal(await canLeave(), false);
  setUnsavedGuard(null);
});

test('paznicul asincron care acceptă permite plecarea', async () => {
  setUnsavedGuard(async () => true);
  assert.equal(await canLeave(), true);
  setUnsavedGuard(null);
});

test('după oprirea paznicului se poate pleca din nou', async () => {
  setUnsavedGuard(() => false);
  setUnsavedGuard(null);
  assert.equal(await canLeave(), true);
});
