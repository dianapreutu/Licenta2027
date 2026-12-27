// progress.js
// Calculele pentru cardul de progres de pe Acasă (fără interfață, ca să poată fi testate separat):
// valoarea curentă, schimbarea față de prima măsurătoare și linia mică a graficului.

import { allCalibrated } from './calibration.js';
import { measuredSeries, smoothPath } from './chart.js';
import { compareMeasurement } from './thresholds.js';

// Rezumatul pozelor, sau null dacă nu există nicio poză.
//   latest   cea mai nouă poză
//   series   suprafața în timp (mm² dacă TOATE pozele cu contur sunt calibrate, altfel px²)
//   current  punctul din serie care aparține ultimei poze (null dacă ultima poză nu are contur)
//   change   schimbarea față de prima măsurătoare, ca fracție (−0.65 = scădere de 65%), sau null
export function summarizeProgress(photos) {
  if (!photos || photos.length === 0) return null;

  const sorted = [...photos].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];

  const inMm = allCalibrated(photos);
  const series = measuredSeries(photos, 'area', inMm);
  const last = series[series.length - 1];
  const current = last && last.id === latest.id ? last : null;

  const change = series.length >= 2
    ? compareMeasurement(series[0].value, last.value, null).change
    : null;

  return {
    first,
    latest,
    inMm,
    unit: inMm ? 'mm²' : 'px²',
    series,
    current,
    change,
    photoCount: photos.length,
    measuredCount: photos.filter(photo => Number.isFinite(photo.area) && photo.area > 0).length
  };
}

// Linia mică a graficului din card, într-o casetă de mărimea cerută.
// Întoarce { line, area, points } sau null dacă sunt mai puțin de două puncte.
//   box  { width, height, top, bottom, left, right }: dimensiunea desenului și marginile lui
export function sparkline(series, box) {
  if (!series || series.length < 2) return null;
  const { width, height, top = 0, bottom = 0, left = 0, right = 0 } = box;

  const times = series.map(point => new Date(point.date).getTime());
  const values = series.map(point => point.value);
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const v0 = Math.min(...values);
  const v1 = Math.max(...values);
  const innerWidth = width - left - right;
  const innerHeight = height - top - bottom;

  const points = series.map((point, index) => {
    // Dacă toate pozele sunt din aceeași clipă, le punem la distanțe egale
    const ratio = t1 === t0 ? index / (series.length - 1) : (times[index] - t0) / (t1 - t0);
    const level = v1 === v0 ? 0.5 : (point.value - v0) / (v1 - v0);
    return { x: left + ratio * innerWidth, y: top + (1 - level) * innerHeight };
  });

  const line = smoothPath(points);
  const lastPoint = points[points.length - 1];
  const area = `${line} L${lastPoint.x.toFixed(1)} ${height} L${points[0].x.toFixed(1)} ${height} Z`;
  return { line, area, points };
}
