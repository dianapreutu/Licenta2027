// Teste pentru i18n: dicționarele rămân sincronizate, înlocuirea valorilor, limba salvată. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { ro } from './ro.js';
import { en } from './en.js';
import {
  STORAGE_KEY, normalizeLanguage, loadLanguage, saveLanguage, getLocale, translate, setCurrentLanguage, getLanguage
} from './store.js';
import { countText } from '../services/format.js';
import { describeChange, describePoint } from '../services/chart.js';
import { issueMessage } from '../services/quality.js';
import { formatMeasurement } from '../services/calibration.js';

const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();

test('cheile din română și engleză sunt aceleași', () => {
  const onlyRo = Object.keys(ro).filter(key => !(key in en));
  const onlyEn = Object.keys(en).filter(key => !(key in ro));
  assert.deepEqual(onlyRo, [], 'chei fără traducere în engleză');
  assert.deepEqual(onlyEn, [], 'chei fără text în română');
});

test('niciun text nu e gol', () => {
  for (const dictionary of [ro, en]) {
    for (const [key, text] of Object.entries(dictionary)) {
      assert.ok(typeof text === 'string' && text.trim().length > 0, `text gol la ${key}`);
    }
  }
});

test('locurile {nume} sunt aceleași în ambele limbi', () => {
  for (const key of Object.keys(ro)) {
    assert.deepEqual(placeholders(en[key]), placeholders(ro[key]), `valori diferite la ${key}`);
  }
});

test('translate înlocuiește valorile și alege limba cerută', () => {
  assert.equal(translate('home.ago', { time: '3 zile' }, 'ro'), 'acum 3 zile');
  assert.equal(translate('home.ago', { time: '3 days' }, 'en'), '3 days ago');
  assert.equal(translate('home.careSince', { date: '1 mai', day: 4 }, 'en'), 'since 1 mai, day 4');
});

test('o valoare lipsă rămâne vizibilă, o cheie necunoscută se întoarce ca atare', () => {
  assert.equal(translate('home.ago', {}, 'ro'), 'acum {time}');
  assert.equal(translate('cheie.inexistenta', {}, 'en'), 'cheie.inexistenta');
});

test('limba: valori necunoscute devin română, se salvează și se citește', () => {
  assert.equal(normalizeLanguage('fr'), 'ro');
  assert.equal(normalizeLanguage('en'), 'en');
  const data = {};
  const storage = { getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = value; } };
  assert.equal(loadLanguage(storage), 'ro');
  saveLanguage('en', storage);
  assert.equal(data[STORAGE_KEY], 'en');
  assert.equal(loadLanguage(storage), 'en');
});

test('stocarea blocată nu strică limba', () => {
  const broken = { getItem() { throw new Error('blocat'); }, setItem() { throw new Error('blocat'); } };
  assert.equal(loadLanguage(broken), 'ro');
  assert.doesNotThrow(() => saveLanguage('en', broken));
});

test('formatul datelor urmează limba', () => {
  assert.equal(getLocale('ro'), 'ro-RO');
  assert.equal(getLocale('en'), 'en-GB');
});

test('„5 poze” în română, „5 photos” în engleză', () => {
  assert.equal(countText(1, 'poză', 'poze', 'ro'), '1 poză');
  assert.equal(countText(5, 'poză', 'poze', 'ro'), '5 poze');
  assert.equal(countText(34, 'poză', 'poze', 'ro'), '34 de poze');
  assert.equal(countText(101, 'poză', 'poze', 'ro'), '101 poze');
  assert.equal(countText(1, 'photo', 'photos', 'en'), '1 photo');
  assert.equal(countText(34, 'photo', 'photos', 'en'), '34 photos');
});

// Funcțiile din servicii folosesc limba curentă; testul o schimbă și o pune la loc
function inLanguage(language, run) {
  const before = getLanguage();
  setCurrentLanguage(language, null);
  try { return run(); } finally { setCurrentLanguage(before, null); }
}

test('mesajele din servicii urmează limba curentă', () => {
  assert.equal(describeChange({ change: 0.1, significant: false }), 'în limita variației');
  assert.equal(inLanguage('en', () => describeChange({ change: 0.1, significant: false })), 'within normal variation');
  assert.equal(inLanguage('en', () => describePoint([{ value: 1 }], 0, 0.36).text), 'Reference');
  assert.match(inLanguage('en', () => issueMessage('dark')), /too dark/);
  assert.match(issueMessage('dark'), /întunecată/);
});

test('erorile de import din backup urmează limba', () => {
  assert.equal(translate('backup.wrongPassword', {}, 'en'), 'The password is wrong or the file is damaged.');
  assert.match(translate('backup.notBackup', {}, 'ro'), /nu este un backup/);
});

test('numerele din servicii urmează limba curentă', () => {
  assert.equal(formatMeasurement(36.44, 'mm'), '36,4 mm');
  assert.equal(inLanguage('en', () => formatMeasurement(36.44, 'mm')), '36.4 mm');
  assert.equal(inLanguage('en', () => formatMeasurement(12345, 'px²')), '12,345 px²');
});
