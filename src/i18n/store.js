// store.js
// Limba curentă a aplicației (română sau engleză) și traducerea textelor.
// Limba se ține aici (nu doar în starea React), ca să o poată folosi și funcțiile simple,
// de exemplu cele care formatează datele sau scriu „5 poze” / „5 photos”.

import { ro } from './ro.js';
import { en } from './en.js';

export const LANGUAGES = ['ro', 'en'];
export const STORAGE_KEY = 'scarmonitor-language';

const DICTIONARIES = { ro, en };
const LOCALES = { ro: 'ro-RO', en: 'en-GB' };

// Orice valoare necunoscută devine română
export function normalizeLanguage(value) {
  return LANGUAGES.includes(value) ? value : 'ro';
}

// Citește limba salvată; dacă stocarea nu e disponibilă, rămâne româna
export function loadLanguage(storage = globalThis.localStorage) {
  try {
    return normalizeLanguage(storage?.getItem(STORAGE_KEY));
  } catch {
    return 'ro';
  }
}

export function saveLanguage(language, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, normalizeLanguage(language));
  } catch {
    // stocarea poate fi blocată: limba rămâne doar pentru sesiunea curentă
  }
}

let current = loadLanguage();

export function getLanguage() {
  return current;
}

// Schimbă limba curentă și atributul lang al paginii (pentru cititoarele de ecran)
export function setCurrentLanguage(language, doc = globalThis.document) {
  current = normalizeLanguage(language);
  if (doc?.documentElement) doc.documentElement.lang = current;
  return current;
}

// „ro-RO” sau „en-GB”, pentru date și numere
export function getLocale(language = current) {
  return LOCALES[language];
}

// Textul unei chei, cu {nume} înlocuit din params. Dacă lipsește în limba aleasă, se folosește româna;
// dacă lipsește și acolo, se întoarce cheia, ca greșeala să se vadă.
export function translate(key, params = {}, language = current) {
  const text = DICTIONARIES[language]?.[key] ?? DICTIONARIES.ro[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}
