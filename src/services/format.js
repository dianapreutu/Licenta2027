// format.js
// Funcții mici pentru afișarea datelor și numerelor, în limba aleasă (română sau engleză).

import { getLanguage, getLocale } from '../i18n/store.js';

// „4 noiembrie 2026, 21:45”
export function formatDate(isoString) {
  return new Date(isoString).toLocaleString(getLocale(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// „4 noiembrie 2026” (fără oră)
export function formatDay(dateString) {
  return new Date(dateString).toLocaleDateString(getLocale(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// „26 oct. 2026”, pentru locurile înguste (de exemplu listele de alegere)
export function formatShortDay(dateString) {
  return new Date(dateString).toLocaleDateString(getLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// „noiembrie 2026”, folosit pentru gruparea pozelor pe luni
export function formatMonth(dateString) {
  const text = new Date(dateString).toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Numărul de zile din calendar dintre două date (ora nu contează:
// de luni seara până marți dimineața este 1 zi).
export function daysBetween(from, to) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(to) - startOfDay(from)) / msPerDay);
}

// Aceeași zi, la ora 00:00 (ora locală)
function startOfDay(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Textul cerut de <input type="datetime-local">, de forma „2026-11-04T21:45”, în ora locală
export function toDateTimeInputValue(date) {
  return toDateInputValue(date) + 'T' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

// Textul cerut de <input type="date">, de forma „2026-11-04”, în ora locală
export function toDateInputValue(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function pad(number) {
  return String(number).padStart(2, '0');
}

// Număr + substantiv. În română: „1 poză”, „5 poze”, „34 de poze”, „101 poze” (de la 20 în sus se pune
// „de”, cu excepția numerelor care se termină în 01–19, ca 101 sau 115). În engleză: „1 photo”, „5 photos”.
export function countText(count, one, many, language = getLanguage()) {
  if (count === 1) return `1 ${one}`;
  if (language === 'en') return `${count} ${many}`;
  const rest = count % 100;
  return count >= 20 && (rest === 0 || rest >= 20) ? `${count} de ${many}` : `${count} ${many}`;
}
