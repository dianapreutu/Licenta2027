// Teste pentru chart.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { measuredSeries, buildChart, niceTicks, describeChange, measurementRows, smoothPath, describePoint } from './chart.js';

const SIZE = { width: 360, height: 230, left: 56, right: 14, top: 14, bottom: 30 };
const photo = (id, day, area, length) => ({ id, createdAt: `2026-10-${day}T07:00:00.000Z`, area, length });
const photos = [
  photo(3, '26', 53620, 699),
  photo(2, '19', 27352, 644),
  photo(1, '12', 47658, 707),
  photo(0, '05', undefined, undefined)
];

test('seria are doar pozele cu valoare, în ordine cronologică', () => {
  const series = measuredSeries(photos, 'area');
  assert.deepEqual(series.map(p => p.id), [1, 2, 3]);
  assert.deepEqual(series.map(p => p.value), [47658, 27352, 53620]);
});

test('fără contur și cu valori invalide, poza nu intră în serie', () => {
  const bad = [photo(1, '01', null, null), photo(2, '02', 0, 0), photo(3, '03', NaN, 5), photo(4, '04', 100, 10)];
  assert.deepEqual(measuredSeries(bad, 'area').map(p => p.id), [4]);
});

test('sub două puncte nu se desenează grafic', () => {
  assert.equal(buildChart(measuredSeries(photos.slice(0, 1), 'area'), 0.36, SIZE), null);
  assert.equal(buildChart([], 0.36, SIZE), null);
});

test('punctele rămân în zona de desen, iar timpul crește spre dreapta', () => {
  const chart = buildChart(measuredSeries(photos, 'area'), 0.36, SIZE);
  const { plot, points } = chart;
  assert.equal(points[0].x, plot.x0);
  assert.equal(points[points.length - 1].x, plot.x1);
  for (const p of points) {
    assert.ok(p.x >= plot.x0 && p.x <= plot.x1);
    assert.ok(p.y >= plot.y0 && p.y <= plot.y1);
  }
  assert.ok(points[0].x < points[1].x && points[1].x < points[2].x);
});

test('valorile mai mari sunt mai sus pe grafic (y mai mic)', () => {
  const { points } = buildChart(measuredSeries(photos, 'area'), 0.36, SIZE);
  assert.ok(points[2].y < points[0].y && points[0].y < points[1].y);
});

test('banda e în jurul primei valori, cu pragul ca lățime', () => {
  const chart = buildChart(measuredSeries(photos, 'area'), 0.36, SIZE);
  assert.ok(Math.abs(chart.band.low - 47658 * 0.64) < 1e-6);
  assert.ok(Math.abs(chart.band.high - 47658 * 1.36) < 1e-6);
  assert.ok(chart.band.yTop < chart.baselineY && chart.baselineY < chart.band.yBottom);
});

test('punctele în afara benzii sunt marcate', () => {
  // prima 47.658; banda 30.501 – 64.815
  const { points } = buildChart(measuredSeries(photos, 'area'), 0.36, SIZE);
  assert.deepEqual(points.map(p => p.inBand), [true, false, true]); // 27.352 e sub bandă
});

test('fără prag nu există bandă și punctele nu sunt judecate', () => {
  const chart = buildChart(measuredSeries(photos, 'area'), null, SIZE);
  assert.equal(chart.band, null);
  assert.deepEqual(chart.points.map(p => p.inBand), [null, null, null]);
});

test('toate valorile egale: graficul tot se desenează, fără împărțire la zero', () => {
  const flat = [photo(1, '01', 100, 10), photo(2, '08', 100, 10)];
  const chart = buildChart(measuredSeries(flat, 'area'), null, SIZE);
  for (const p of chart.points) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
});

test('aceeași dată la toate pozele: sunt așezate egal pe orizontală', () => {
  const same = [photo(1, '01', 100, 10), photo(2, '01', 120, 10), photo(3, '01', 140, 10)];
  const { points, plot } = buildChart(measuredSeries(same, 'area'), null, SIZE);
  assert.equal(points[1].x, (plot.x0 + plot.x1) / 2);
});

test('liniile de ajutor sunt valori rotunde în domeniul graficului', () => {
  const ticks = niceTicks(23000, 57000, 4);
  assert.ok(ticks.length >= 3);
  for (const t of ticks) assert.ok(t >= 23000 && t <= 57000 && t % 1000 === 0);
});

test('textul comparației', () => {
  assert.equal(describeChange({ change: 0.5, significant: true }), '+50%');
  assert.equal(describeChange({ change: 0.1, significant: false }), 'în limita variației');
  assert.equal(describeChange({ change: -0.25, significant: null }), '−25%');
  assert.equal(describeChange({ change: null, significant: null }), '—');
});

test('lista: cele mai noi primele, fiecare față de poza anterioară', () => {
  const rows = measurementRows(photos, { area: 0.36, length: 0.11 });
  assert.deepEqual(rows.map(r => r.id), [3, 2, 1]);
  assert.equal(rows[2].areaChange, null); // prima nu are cu ce se compara
  assert.equal(rows[1].areaChange, '−43%'); // 47.658 -> 27.352, peste prag
  assert.equal(rows[1].lengthChange, 'în limita variației'); // 707 -> 644 = −9%
  assert.equal(rows[0].areaChange, '+96%'); // 27.352 -> 53.620
});

test('lista nu include pozele fără contur și funcționează fără praguri', () => {
  const rows = measurementRows(photos, { area: null, length: null });
  assert.equal(rows.length, 3);
  assert.equal(rows[1].lengthChange, '−9%');
});

test('curba trece prin puncte și nu depășește valorile dintre ele', () => {
  const pts = [{ x: 0, y: 100 }, { x: 50, y: 20 }, { x: 100, y: 20 }, { x: 150, y: 90 }];
  const d = smoothPath(pts);
  assert.ok(d.startsWith('M0.0 100.0'));
  assert.equal((d.match(/C/g) || []).length, 3);
  assert.ok(d.endsWith('150.0 90.0'));
  // punctele de control rămân între y=20 și y=100 (nu apar vârfuri inventate)
  const ys = [...d.matchAll(/C([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)/g)].flatMap(m => [Number(m[2]), Number(m[4])]);
  for (const y of ys) assert.ok(y >= 20 && y <= 100);
});

test('domeniul urmărește datele; banda îl lărgește doar dacă un punct o depășește', () => {
  const inside = buildChart(measuredSeries([photo(1, '01', 43250, 1), photo(2, '08', 40726, 1)], 'area'), 0.36, SIZE);
  assert.ok(inside.domain.max < 50000 && inside.domain.min > 35000);
  assert.ok(inside.band.yTop === inside.plot.y0 && inside.band.yBottom === inside.plot.y1); // banda acoperă tot graficul
  const outside = buildChart(measuredSeries(photos, 'area'), 0.36, SIZE);
  assert.ok(outside.domain.min < 27352); // 27.352 e sub bandă și se vede față de marginea ei
});

test('verdictul unui punct față de prima măsurătoare', () => {
  const series = measuredSeries(photos, 'area'); // 47.658, 27.352, 53.620
  assert.deepEqual(describePoint(series, 0, 0.36), { text: 'Referința', significant: false, reference: true });
  assert.equal(describePoint(series, 1, 0.36).text, '−43%');
  assert.equal(describePoint(series, 1, 0.36).significant, true);
  assert.equal(describePoint(series, 2, 0.36).text, 'în limita variației');
  assert.equal(describePoint(series, 2, 0.36).significant, false);
});
