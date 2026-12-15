// Teste pentru calibration.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COIN_PRESETS, distance, mmPerPixel, toMillimetres, measurementValue,
  parseDiameter, isValidDiameter, formatMeasurement, allCalibrated
} from './calibration.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('distanța dintre două puncte (3-4-5)', () => {
  assert.equal(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
});

test('scara: o monedă de 25 mm care ocupă 250 px înseamnă 0,1 mm/px', () => {
  close(mmPerPixel({ x: 100, y: 100 }, { x: 350, y: 100 }, 25), 0.1);
});

test('scara nu depinde de direcția în care e marcat diametrul', () => {
  const a = mmPerPixel({ x: 0, y: 0 }, { x: 300, y: 400 }, 25);
  const b = mmPerPixel({ x: 10, y: 10 }, { x: 510, y: 10 }, 25);
  close(a, b);
});

test('scara nu se calculează pentru puncte lipsă, prea apropiate sau diametru invalid', () => {
  assert.equal(mmPerPixel(null, { x: 1, y: 1 }, 25), null);
  assert.equal(mmPerPixel({ x: 0, y: 0 }, { x: 5, y: 0 }, 25), null);
  assert.equal(mmPerPixel({ x: 0, y: 0 }, { x: 200, y: 0 }, 0), null);
  assert.equal(mmPerPixel({ x: 0, y: 0 }, { x: 200, y: 0 }, NaN), null);
});

test('lungimea se înmulțește cu scara, suprafața cu pătratul scării', () => {
  const mm = toMillimetres({ mmPerPx: 0.1, area: 40000, length: 600 });
  close(mm.lengthMm, 60);
  close(mm.areaMm2, 400);
});

test('dublarea scării dă lungime ×2 și suprafață ×4', () => {
  const a = toMillimetres({ mmPerPx: 0.1, area: 1000, length: 100 });
  const b = toMillimetres({ mmPerPx: 0.2, area: 1000, length: 100 });
  close(b.lengthMm / a.lengthMm, 2);
  close(b.areaMm2 / a.areaMm2, 4);
});

test('fără calibrare sau fără contur nu există valori în mm', () => {
  assert.equal(toMillimetres({ area: 100, length: 10 }), null);
  assert.equal(toMillimetres({ mmPerPx: 0.1 }), null);
  assert.equal(toMillimetres({ mmPerPx: 0, area: 100, length: 10 }), null);
  assert.equal(toMillimetres({ mmPerPx: -1, area: 100, length: 10 }), null);
  assert.equal(toMillimetres(null), null);
});

test('measurementValue: mm pentru pozele calibrate, px pentru celelalte', () => {
  const calibrated = { mmPerPx: 0.1, area: 40000, length: 600 };
  assert.deepEqual(measurementValue(calibrated, 'length'), { value: 60, unit: 'mm' });
  assert.equal(measurementValue(calibrated, 'area').unit, 'mm²');
  assert.deepEqual(measurementValue(calibrated, 'length', false), { value: 600, unit: 'px' });
  assert.deepEqual(measurementValue({ area: 5, length: 3 }, 'area'), { value: 5, unit: 'px²' });
});

test('diametrul scris de utilizator: virgulă sau punct, în intervalul acceptat', () => {
  assert.equal(parseDiameter('24,5'), 24.5);
  assert.equal(parseDiameter(' 24.5 '), 24.5);
  for (const bad of ['', 'abc', '0', '-3', '4', '100', null, undefined]) {
    assert.equal(parseDiameter(bad), null);
  }
  assert.equal(isValidDiameter(23.25), true);
});

test('monedele euro presetate au diametrele oficiale', () => {
  assert.equal(COIN_PRESETS.find(c => c.id === 'euro1').diameterMm, 23.25);
  assert.equal(COIN_PRESETS.find(c => c.id === 'euro2').diameterMm, 25.75);
});

test('formatarea: o zecimală pentru valori mici în mm, întregi în pixeli', () => {
  assert.equal(formatMeasurement(36.44, 'mm'), '36,4 mm');
  assert.equal(formatMeasurement(1234.5, 'mm²'), '1.235 mm²');
  assert.equal(formatMeasurement(43250, 'px²'), '43.250 px²');
  assert.equal(formatMeasurement(NaN, 'mm'), '—');
});

test('seria se poate afișa în mm doar dacă toate pozele cu contur sunt calibrate', () => {
  const ok = { mmPerPx: 0.1, area: 100, length: 10 };
  const raw = { area: 100, length: 10 };
  const noContour = {};
  assert.equal(allCalibrated([ok, ok, noContour]), true);
  assert.equal(allCalibrated([ok, raw]), false);
  assert.equal(allCalibrated([noContour]), false);
  assert.equal(allCalibrated([]), false);
});
