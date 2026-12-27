// Teste pentru theme.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_KEY, normalizePreference, resolveTheme, nextPreference, loadPreference, savePreference, applyTheme
} from './theme.js';

// Stocare falsă, ca în Node să nu depindem de browser
function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: key => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = value; },
    data
  };
}

test('valorile necunoscute devin „auto”', () => {
  assert.equal(normalizePreference('dark'), 'dark');
  assert.equal(normalizePreference('albastru'), 'auto');
  assert.equal(normalizePreference(null), 'auto');
  assert.equal(normalizePreference(undefined), 'auto');
});

test('tema efectivă: alegerea explicită bate setarea sistemului, „auto” o urmează', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('auto', true), 'dark');
  assert.equal(resolveTheme('auto', false), 'light');
});

test('comutatorul trece prin cele trei stări și se întoarce la început', () => {
  assert.equal(nextPreference('auto'), 'light');
  assert.equal(nextPreference('light'), 'dark');
  assert.equal(nextPreference('dark'), 'auto');
  assert.equal(nextPreference('ceva'), 'light'); // valoare necunoscută = „auto”
});

test('alegerea se salvează și se citește înapoi', () => {
  const storage = fakeStorage();
  assert.equal(loadPreference(storage), 'auto');
  savePreference('dark', storage);
  assert.equal(storage.data[THEME_KEY], 'dark');
  assert.equal(loadPreference(storage), 'dark');
});

test('o valoare stricată din stocare se ignoră', () => {
  assert.equal(loadPreference(fakeStorage({ [THEME_KEY]: 'xyz' })), 'auto');
});

test('stocarea blocată nu strică aplicația', () => {
  const broken = {
    getItem() { throw new Error('blocat'); },
    setItem() { throw new Error('blocat'); }
  };
  assert.equal(loadPreference(broken), 'auto');
  assert.doesNotThrow(() => savePreference('dark', broken));
});

test('applyTheme pune atributul pe <html> și schimbă culoarea barei de sus', () => {
  const meta = { content: '', setAttribute(name, value) { if (name === 'content') this.content = value; } };
  const doc = {
    documentElement: { dataset: {} },
    querySelector: selector => (selector === 'meta[name="theme-color"]' ? meta : null)
  };
  assert.equal(applyTheme('dark', false, doc), 'dark');
  assert.equal(doc.documentElement.dataset.theme, 'dark');
  assert.equal(meta.content, '#a8466a');
  assert.equal(applyTheme('auto', false, doc), 'light');
  assert.equal(meta.content, '#c0607a');
});
