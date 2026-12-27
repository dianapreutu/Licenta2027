// chart.js
// Calculele pentru graficul evoluției și pentru lista măsurătorilor (fără nicio parte de interfață,
// ca să poată fi testate separat). Graficul în sine e desenat în components/EvolutionChart.jsx.

import { compareMeasurement, formatChange } from './thresholds.js';
import { measurementValue } from './calibration.js';
import { translate } from '../i18n/store.js';

// Cele două măsurători urmărite în timp
export const METRICS = {
  area: { unit: 'px²' },
  length: { unit: 'px' }
};

// Pozele care au valoarea cerută (suprafață sau lungime), în ordine cronologică (cele mai vechi primele).
// Pozele fără contur nu intră.
// Cu inMm = true valorile sunt în mm / mm² (doar pentru pozele calibrate; vezi calibration.js).
export function measuredSeries(photos, metric, inMm = false) {
  return photos
    .filter(photo => Number.isFinite(photo[metric]) && photo[metric] > 0)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map(photo => ({ id: photo.id, date: photo.createdAt, value: measurementValue(photo, metric, inMm).value }));
}

// Pregătește tot ce trebuie desenat: pozițiile punctelor, banda de variație, liniile de ajutor.
//   series     lista din measuredSeries
//   threshold  pragul de variație ca fracție (0.36) sau null
//   size       { width, height, left, right, top, bottom }: dimensiunea desenului și marginile lui
// Întoarce null dacă sunt mai puțin de două puncte (nu are ce linie să deseneze).
export function buildChart(series, threshold, size) {
  if (series.length < 2) return null;
  const { width, height, left, right, top, bottom } = size;
  const plot = { x0: left, x1: width - right, y0: top, y1: height - bottom };

  // Banda: valoarea primei măsurători ± pragul
  const baseline = series[0].value;
  const hasBand = Number.isFinite(threshold) && threshold > 0;
  const band = hasBand ? { low: baseline * (1 - threshold), high: baseline * (1 + threshold) } : null;

  // Domeniul axei verticale: urmărește valorile. Banda intră în domeniu doar cât e nevoie ca un punct
  // din afara ei să se vadă față de marginea ei; altfel banda acoperă tot graficul (e tăiată la margini).
  const values = series.map(p => p.value);
  let min = Math.min(...values, ...(band && values.some(v => v < band.low) ? [band.low] : []));
  let max = Math.max(...values, ...(band && values.some(v => v > band.high) ? [band.high] : []));
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.18;
  min = Math.max(0, min - pad);
  max += pad;

  const ticks = niceTicks(min, max, 4);
  const yOf = value => plot.y1 - ((value - min) / (max - min)) * (plot.y1 - plot.y0);

  // Axa orizontală e proporțională cu timpul; dacă toate pozele au aceeași dată, sunt așezate egal
  const t0 = new Date(series[0].date).getTime();
  const t1 = new Date(series[series.length - 1].date).getTime();
  const xOf = (point, index) => {
    const ratio = t1 > t0 ? (new Date(point.date).getTime() - t0) / (t1 - t0) : index / (series.length - 1);
    return plot.x0 + ratio * (plot.x1 - plot.x0);
  };

  const points = series.map((point, index) => ({
    ...point,
    x: xOf(point, index),
    y: yOf(point.value),
    // în limita variației față de prima măsurătoare (prima e chiar referința)
    inBand: band ? point.value >= band.low && point.value <= band.high : null
  }));

  return {
    plot,
    points,
    path: smoothPath(points),
    areaPath: `${smoothPath(points)} L${points[points.length - 1].x.toFixed(1)} ${plot.y1} L${points[0].x.toFixed(1)} ${plot.y1} Z`,
    band: band && { ...band, yTop: yOf(Math.min(band.high, max)), yBottom: yOf(Math.max(band.low, min)) },
    baselineY: yOf(baseline),
    ticks: ticks.map(value => ({ value, y: yOf(value) })),
    domain: { min, max }
  };
}

// Aproximativ „count” valori rotunde (1, 2 sau 5 înmulțit cu o putere a lui 10) între min și max
export function niceTicks(min, max, count) {
  const rough = (max - min) / count;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map(m => m * magnitude).find(s => s >= rough);
  const ticks = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

// Textul unei comparații: „în limita variației” sau procentul, ca „+12%” / „−25%”
export function describeChange({ change, significant }) {
  if (change === null) return '—';
  return significant === false ? translate('chart.withinVariation') : formatChange(change);
}

// Rândurile listei de măsurători, cele mai noi primele. Fiecare se compară cu măsurătoarea anterioară
// (cea mai veche nu are cu ce). Pozele fără contur nu apar.
export function measurementRows(photos, thresholds, inMm = false) {
  const measured = photos
    .filter(photo => Number.isFinite(photo.area) && photo.area > 0 && Number.isFinite(photo.length) && photo.length > 0)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // Valorile din rânduri sunt în mm când inMm e adevărat; comparațiile se fac pe aceleași valori
  const values = measured.map(photo => ({
    area: measurementValue(photo, 'area', inMm).value,
    length: measurementValue(photo, 'length', inMm).value
  }));

  return measured
    .map((photo, index) => {
      const previous = values[index - 1];
      const current = values[index];
      return {
        id: photo.id,
        date: photo.createdAt,
        area: current.area,
        length: current.length,
        areaChange: previous ? describeChange(compareMeasurement(previous.area, current.area, thresholds.area)) : null,
        lengthChange: previous ? describeChange(compareMeasurement(previous.length, current.length, thresholds.length)) : null
      };
    })
    .reverse();
}

// Curba netedă prin puncte (interpolare monotonă, Fritsch–Carlson): trece exact prin fiecare punct
// și nu depășește valorile dintre ele, deci nu inventează vârfuri sau scăderi care nu există în date.
export function smoothPath(points) {
  const n = points.length;
  if (n < 2) return '';
  const dx = [];
  const slope = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    slope[i] = dx[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / dx[i];
  }
  const tangent = [slope[0]];
  for (let i = 1; i < n - 1; i++) {
    tangent[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  tangent[n - 1] = slope[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) { tangent[i] = 0; tangent[i + 1] = 0; continue; }
    const a = tangent[i] / slope[i];
    const b = tangent[i + 1] / slope[i];
    const sum = a * a + b * b;
    if (sum > 9) {
      const tau = 3 / Math.sqrt(sum);
      tangent[i] = tau * a * slope[i];
      tangent[i + 1] = tau * b * slope[i];
    }
  }
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const c1x = points[i].x + dx[i] / 3;
    const c1y = points[i].y + (tangent[i] * dx[i]) / 3;
    const c2x = points[i + 1].x - dx[i] / 3;
    const c2y = points[i + 1].y - (tangent[i + 1] * dx[i]) / 3;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${points[i + 1].x.toFixed(1)} ${points[i + 1].y.toFixed(1)}`;
  }
  return d;
}

// Ce spune un punct față de prima măsurătoare (referința): textul și dacă schimbarea e peste prag
export function describePoint(series, index, threshold) {
  if (index === 0) return { text: translate('chart.reference'), significant: false, reference: true };
  const result = compareMeasurement(series[0].value, series[index].value, threshold);
  return { text: describeChange(result), significant: result.significant === true || (result.significant === null && result.change !== 0), reference: false };
}
