// Teste pentru reamintirea de backup. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { backupReminder, markBackupDone, lastBackupAt } from './backupReminder.js';

const photo = (createdAt) => ({ createdAt });
const now = new Date('2026-12-27T12:00:00Z');

test('fără poze nu apare nicio reamintire', () => {
  assert.equal(backupReminder([], null, now), null);
});

test('poze recente și niciun export: încă nu e momentul', () => {
  assert.equal(backupReminder([photo('2026-12-20T10:00:00Z')], null, now), null);
});

test('niciun export și prima poză veche de peste 30 de zile: reamintire după zile', () => {
  const result = backupReminder([photo('2026-11-01T10:00:00Z')], null, now);
  assert.equal(result.reason, 'days');
  assert.equal(result.photos, 1);
});

test('export recent și poze puține: nu apare', () => {
  const photos = [photo('2026-12-01T10:00:00Z'), photo('2026-12-22T10:00:00Z')];
  assert.equal(backupReminder(photos, '2026-12-20T10:00:00Z', now), null);
});

test('au trecut 30 de zile de la export și există poze noi: reamintire după zile', () => {
  const result = backupReminder([photo('2026-11-25T10:00:00Z')], '2026-11-20T10:00:00Z', now);
  assert.equal(result.reason, 'days');
  assert.ok(result.days >= 30);
});

test('au trecut 30 de zile, dar nu sunt poze noi: nu apare', () => {
  assert.equal(backupReminder([photo('2026-10-01T10:00:00Z')], '2026-11-01T10:00:00Z', now), null);
});

test('10 poze noi de la export: reamintire după poze, chiar dacă exportul e recent', () => {
  const photos = Array.from({ length: 10 }, (_, i) => photo(`2026-12-${10 + i}T10:00:00Z`));
  const result = backupReminder(photos, '2026-12-09T10:00:00Z', now);
  assert.equal(result.reason, 'photos');
  assert.equal(result.photos, 10);
});

test('9 poze noi și export recent: nu apare', () => {
  const photos = Array.from({ length: 9 }, (_, i) => photo(`2026-12-${10 + i}T10:00:00Z`));
  assert.equal(backupReminder(photos, '2026-12-09T10:00:00Z', now), null);
});

test('data exportului se ține minte și se citește înapoi', () => {
  const data = {};
  const storage = { setItem: (k, v) => { data[k] = v; }, getItem: k => data[k] ?? null };
  assert.equal(lastBackupAt(storage), null);
  markBackupDone(now, storage);
  assert.equal(lastBackupAt(storage), now.toISOString());
});

test('fără localStorage nu se strică nimic', () => {
  const broken = { setItem() { throw new Error('blocat'); }, getItem() { throw new Error('blocat'); } };
  assert.doesNotThrow(() => markBackupDone(now, broken));
  assert.equal(lastBackupAt(broken), null);
});
