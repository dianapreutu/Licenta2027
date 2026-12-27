// Teste pentru cardul de progres de pe Acasă. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeProgress, sparkline } from './progress.js';

const photo = (id, createdAt, extra = {}) => ({ id, createdAt, ...extra });

test('fără poze nu există rezumat', () => {
  assert.equal(summarizeProgress([]), null);
  assert.equal(summarizeProgress(undefined), null);
});

test('o poză fără contur: nu are valoare curentă și nici schimbare', () => {
  const summary = summarizeProgress([photo(1, '2026-12-01T10:00:00Z')]);
  assert.equal(summary.latest.id, 1);
  assert.equal(summary.current, null);
  assert.equal(summary.change, null);
  assert.equal(summary.measuredCount, 0);
  assert.equal(summary.photoCount, 1);
});

test('două poze cu contur, în pixeli: schimbarea față de prima', () => {
  const summary = summarizeProgress([
    photo(2, '2026-12-20T10:00:00Z', { area: 500, length: 40 }),
    photo(1, '2026-12-01T10:00:00Z', { area: 1000, length: 60 })
  ]);
  assert.equal(summary.unit, 'px²');
  assert.equal(summary.inMm, false);
  assert.equal(summary.current.value, 500);
  assert.equal(summary.change, -0.5);
  assert.equal(summary.first.id, 1);
  assert.equal(summary.latest.id, 2);
});

test('dacă toate pozele cu contur sunt calibrate, valorile sunt în mm²', () => {
  const summary = summarizeProgress([
    photo(1, '2026-12-01T10:00:00Z', { area: 1000, length: 60, mmPerPx: 0.1 }),
    photo(2, '2026-12-20T10:00:00Z', { area: 500, length: 40, mmPerPx: 0.1 })
  ]);
  assert.equal(summary.unit, 'mm²');
  assert.equal(Math.round(summary.series[0].value * 100) / 100, 10);
  assert.equal(Math.round(summary.current.value * 100) / 100, 5);
});

test('ultima poză fără contur: seria rămâne, dar nu există valoare curentă', () => {
  const summary = summarizeProgress([
    photo(1, '2026-12-01T10:00:00Z', { area: 1000, length: 60 }),
    photo(2, '2026-12-10T10:00:00Z', { area: 800, length: 50 }),
    photo(3, '2026-12-20T10:00:00Z')
  ]);
  assert.equal(summary.series.length, 2);
  assert.equal(summary.current, null);
  assert.equal(summary.measuredCount, 2);
});

test('linia graficului: pornește din colțul potrivit și nu are valori invalide', () => {
  const series = [
    { id: 1, date: '2026-12-01T10:00:00Z', value: 1000 },
    { id: 2, date: '2026-12-10T10:00:00Z', value: 600 },
    { id: 3, date: '2026-12-20T10:00:00Z', value: 300 }
  ];
  const box = { width: 300, height: 80, top: 10, bottom: 10, left: 5, right: 5 };
  const result = sparkline(series, box);
  assert.equal(result.points.length, 3);
  assert.equal(result.points[0].x, 5);
  assert.equal(result.points[2].x, 295);
  assert.ok(result.points[0].y < result.points[2].y, 'valoarea mare e sus, cea mică jos');
  assert.ok(result.line.startsWith('M5.0 10.0'));
  assert.ok(!/NaN|undefined/.test(result.line + result.area));
});

test('linia graficului: valori egale sau aceeași clipă nu produc NaN, iar cu un singur punct nu există linie', () => {
  const same = [
    { id: 1, date: '2026-12-01T10:00:00Z', value: 500 },
    { id: 2, date: '2026-12-01T10:00:00Z', value: 500 }
  ];
  const result = sparkline(same, { width: 200, height: 60 });
  assert.ok(!/NaN/.test(result.line));
  assert.equal(sparkline([same[0]], { width: 200, height: 60 }), null);
});
