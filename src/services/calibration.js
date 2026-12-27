// calibration.js
// Calibrarea cu un obiect de referință (o monedă): transformă pixelii în milimetri.
// Fără nicio parte de interfață, ca să poată fi testat separat (calibration.test.js).

import { getLocale } from '../i18n/store.js';
//
// Principiul: moneda are un diametru cunoscut. Utilizatorul marchează pe poză două puncte pe marginile
// opuse ale monedei (capetele unui diametru). Distanța dintre ele, în pixeli, corespunde diametrului real:
//   scara (mm/px) = diametrul monedei (mm) / distanța dintre puncte (px)
// Apoi: lungime (mm) = lungime (px) × scara  și  suprafață (mm²) = suprafață (px²) × scara².
// Calibrarea e corectă doar dacă moneda e în același plan cu cicatricea, iar telefonul e perpendicular.

// Diametrele monedelor euro: Comisia Europeană, ec.europa.eu (monede euro, specificații).
// Monedele românești nu sunt incluse: diametrul lor se introduce manual, după măsurare cu șublerul.
export const COIN_PRESETS = [
  { id: 'ron50', label: '50 bani', diameterMm: 23.75 },
  { id: 'ron10', label: '10 bani', diameterMm: 20.5 },
  { id: 'ron5', label: '5 bani', diameterMm: 18.25 },
  { id: 'ron1', label: '1 ban', diameterMm: 16.75 },
  { id: 'euro1', label: '1 euro', diameterMm: 23.25 },
  { id: 'euro2', label: '2 euro', diameterMm: 25.75 }
];

// Sub această distanță (în pixeli) cele două puncte sunt prea apropiate: scara ar fi nesigură
export const MIN_DISTANCE_PX = 20;

// Intervalul acceptat pentru diametrul introdus manual (mm)
export const MIN_DIAMETER_MM = 5;
export const MAX_DIAMETER_MM = 60;

// Distanța dintre două puncte {x, y}, în pixeli
export function distance(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

// Diametrul în milimetri e valid dacă e un număr în intervalul acceptat
export function isValidDiameter(diameterMm) {
  return typeof diameterMm === 'number' && Number.isFinite(diameterMm)
    && diameterMm >= MIN_DIAMETER_MM && diameterMm <= MAX_DIAMETER_MM;
}

// Citește diametrul scris de utilizator: acceptă virgulă sau punct zecimal („24,5” sau „24.5”).
// Întoarce un număr sau null dacă textul nu e valid.
export function parseDiameter(text) {
  if (typeof text !== 'string') return null;
  const value = Number(text.trim().replace(',', '.'));
  return isValidDiameter(value) ? value : null;
}

// Scara în milimetri pe pixel, din cele două puncte și diametrul monedei.
// Întoarce null dacă punctele lipsesc, sunt prea apropiate sau diametrul e invalid.
export function mmPerPixel(p1, p2, diameterMm) {
  if (!p1 || !p2 || !isValidDiameter(diameterMm)) return null;
  const pixels = distance(p1, p2);
  if (!Number.isFinite(pixels) || pixels < MIN_DISTANCE_PX) return null;
  return diameterMm / pixels;
}

// Măsurătorile unei poze în milimetri, sau null dacă poza nu e calibrată ori nu are contur.
// Pozele necalibrate rămân în pixeli.
export function toMillimetres(photo) {
  const scale = photo?.mmPerPx;
  if (!Number.isFinite(scale) || scale <= 0) return null;
  if (!Number.isFinite(photo.area) || photo.area <= 0) return null;
  if (!Number.isFinite(photo.length) || photo.length <= 0) return null;
  return {
    areaMm2: photo.area * scale * scale,
    lengthMm: photo.length * scale
  };
}

// Valoarea unei măsurători („area” sau „length”) în unitatea cerută: „mm” dacă poza e calibrată,
// altfel în pixeli. Întoarce { value, unit }.
export function measurementValue(photo, metric, preferMm = true) {
  const mm = preferMm ? toMillimetres(photo) : null;
  if (mm) {
    return metric === 'area'
      ? { value: mm.areaMm2, unit: 'mm²' }
      : { value: mm.lengthMm, unit: 'mm' };
  }
  return { value: photo[metric], unit: metric === 'area' ? 'px²' : 'px' };
}

// Formatare pentru afișare: în mm valorile mici păstrează o zecimală („36,4 mm”), în pixeli sunt întregi
export function formatMeasurement(value, unit) {
  if (!Number.isFinite(value)) return '—';
  const isMm = unit === 'mm' || unit === 'mm²';
  const digits = isMm && value < 100 ? 1 : 0;
  return `${value.toLocaleString(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${unit}`;
}

// Poate fi afișată o serie în milimetri? Doar dacă TOATE pozele cu contur sunt calibrate:
// într-un grafic nu se amestecă pixelii cu milimetrii.
export function allCalibrated(photos) {
  const measured = photos.filter(photo => Number.isFinite(photo.area) && photo.area > 0);
  return measured.length > 0 && measured.every(photo => toMillimetres(photo) !== null);
}
