// Teste pentru quality.js. Se rulează cu: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toGrayscale, meanBrightness, laplacianVariance, analyzePixels, assessQuality, QUALITY_LIMITS
} from './quality.js';

// Imagine RGBA sintetică, pixel cu pixel, din funcția gray(x, y)
function image(width, height, gray) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      rgba[i] = rgba[i + 1] = rgba[i + 2] = gray(x, y);
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

// Un tablă de șah (margini puternice) și versiunea ei „mișcată” (medie pe 5 pixeli pe orizontală)
const checker = (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 230 : 20);
function blurred(x, y) {
  let sum = 0;
  for (let d = -2; d <= 2; d++) sum += checker(x + d, y);
  return sum / 5;
}

test('tonuri de gri: alb = 255, negru = 0', () => {
  const gray = toGrayscale(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1);
  assert.ok(Math.abs(gray[0] - 255) < 0.01);
  assert.equal(gray[1], 0);
});

test('luminozitatea medie', () => {
  assert.equal(meanBrightness(new Float32Array([0, 100, 200])), 100);
  assert.equal(meanBrightness(new Float32Array([])), 0);
});

test('o imagine uniformă nu are margini: claritate 0', () => {
  const gray = toGrayscale(image(32, 32, () => 128), 32, 32);
  assert.equal(laplacianVariance(gray, 32, 32), 0);
});

test('imaginile prea mici nu se analizează', () => {
  assert.equal(laplacianVariance(new Float32Array(4), 2, 2), 0);
});

test('imaginea cu margini clare e mai clară decât aceeași imagine neclară', () => {
  const sharp = analyzePixels(image(64, 64, checker), 64, 64).sharpness;
  const soft = analyzePixels(image(64, 64, blurred), 64, 64).sharpness;
  assert.ok(sharp > soft * 2, `${sharp} vs ${soft}`);
  assert.ok(sharp > QUALITY_LIMITS.blurry);
});

test('verdictul: poză bună, întunecată, supraexpusă, neclară', () => {
  assert.deepEqual(assessQuality({ brightness: 130, sharpness: 300 }), []);
  assert.deepEqual(assessQuality({ brightness: 30, sharpness: 300 }), ['dark']);
  assert.deepEqual(assessQuality({ brightness: 230, sharpness: 300 }), ['bright']);
  assert.deepEqual(assessQuality({ brightness: 130, sharpness: 5 }), ['blurry']);
  assert.deepEqual(assessQuality({ brightness: 20, sharpness: 5 }), ['dark', 'blurry']);
});

test('pragurile exacte nu dau avertizare', () => {
  assert.deepEqual(assessQuality({ brightness: QUALITY_LIMITS.tooDark, sharpness: QUALITY_LIMITS.blurry }), []);
  assert.deepEqual(assessQuality({ brightness: QUALITY_LIMITS.tooBright, sharpness: QUALITY_LIMITS.blurry }), []);
});
