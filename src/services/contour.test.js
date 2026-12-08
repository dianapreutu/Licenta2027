// Teste pentru contour.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateArea, calculateLength, simplifyPoints, isValidContour, hasUnsavedContour
} from './contour.js';

const square = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
const rectangle = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 10 }, { x: 0, y: 10 }];

test('suprafața unui pătrat de 10 × 10 este 100', () => {
  assert.equal(calculateArea(square), 100);
});

test('suprafața nu depinde de sensul în care e parcurs conturul', () => {
  assert.equal(calculateArea([...square].reverse()), 100);
});

test('lungimea unui dreptunghi 100 × 10 este 100', () => {
  assert.ok(Math.abs(calculateLength(rectangle) - 100) < 1e-9);
});

test('lungimea nu depinde de rotirea conturului', () => {
  const angle = Math.PI / 6;
  const rotated = rectangle.map(p => ({
    x: p.x * Math.cos(angle) - p.y * Math.sin(angle),
    y: p.x * Math.sin(angle) + p.y * Math.cos(angle)
  }));
  assert.ok(Math.abs(calculateLength(rotated) - 100) < 1e-6);
});

test('simplificarea păstrează doar punctele îndepărtate destul', () => {
  const points = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 10, y: 0 }];
  assert.deepEqual(simplifyPoints(points, 5), [{ x: 0, y: 0 }, { x: 10, y: 0 }]);
  assert.deepEqual(simplifyPoints([], 5), []);
});

test('un contur cu prea puține puncte nu e valid', () => {
  assert.equal(isValidContour(square, 100, 100), false);
});

test('o linie trasă dus-întors nu e un contur valid', () => {
  const line = [];
  for (let x = 0; x < 50; x++) line.push({ x: x * 10, y: 100 });
  for (let x = 49; x >= 0; x--) line.push({ x: x * 10, y: 101 });
  assert.equal(isValidContour(line, 900, 1200), false);
});

test('un contur care închide o suprafață reală e valid', () => {
  const band = [];
  for (let x = 0; x <= 400; x += 50) band.push({ x: 100 + x, y: 500 });
  for (let x = 400; x >= 0; x -= 50) band.push({ x: 100 + x, y: 560 });
  assert.equal(isValidContour(band, 900, 1200), true);
});

test('fără desen și fără contur salvat, nu sunt modificări nesalvate', () => {
  assert.equal(hasUnsavedContour([], undefined), false);
  assert.equal(hasUnsavedContour([], null), false);
});

test('un desen nou, fără contur salvat, e nesalvat', () => {
  assert.equal(hasUnsavedContour(square, undefined), true);
});

test('același contur ca cel salvat nu e nesalvat', () => {
  assert.equal(hasUnsavedContour(square, square.map(p => ({ ...p }))), false);
});

test('un contur modificat față de cel salvat e nesalvat', () => {
  const changed = square.map((p, i) => (i === 2 ? { x: 11, y: 10 } : p));
  assert.equal(hasUnsavedContour(changed, square), true);
});

test('ștergerea unui contur salvat e o modificare nesalvată', () => {
  assert.equal(hasUnsavedContour([], square), true);
});
