// Teste pentru thresholds.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { THRESHOLDS, compareMeasurement, formatChange } from './thresholds.js';

test('schimbarea e calculată față de valoarea „înainte”', () => {
  assert.equal(compareMeasurement(100, 150, 0.2).change, 0.5);
  assert.equal(compareMeasurement(200, 100, 0.2).change, -0.5);
});

test('peste prag: schimbare semnificativă, în ambele sensuri', () => {
  assert.equal(compareMeasurement(100, 130, 0.2).significant, true);
  assert.equal(compareMeasurement(100, 70, 0.2).significant, true);
});

test('sub prag: în limita variației', () => {
  assert.equal(compareMeasurement(100, 110, 0.2).significant, false);
  assert.equal(compareMeasurement(100, 90, 0.2).significant, false);
});

test('exact pe prag se socotește schimbare', () => {
  assert.equal(compareMeasurement(100, 125, 0.25).significant, true);
});

test('fără prag stabilit: schimbarea se calculează, dar nu se judecă', () => {
  const result = compareMeasurement(100, 150, null);
  assert.equal(result.change, 0.5);
  assert.equal(result.significant, null);
});

test('valori lipsă sau invalide nu dau rezultat', () => {
  for (const bad of [null, undefined, 0, -5, NaN, '12']) {
    assert.deepEqual(compareMeasurement(bad, 100, 0.2), { change: null, significant: null });
    assert.deepEqual(compareMeasurement(100, bad, 0.2), { change: null, significant: null });
  }
});

test('formatarea procentului', () => {
  assert.equal(formatChange(0.256), '+26%');
  assert.equal(formatChange(-0.254), '−25%');
  assert.equal(formatChange(0.002), '0%');
});

test('pragurile configurate sunt fracții (0.36, nu 36) sau null', () => {
  for (const value of Object.values(THRESHOLDS)) {
    assert.ok(value === null || (value > 0 && value < 1), `prag invalid: ${value}`);
  }
});
