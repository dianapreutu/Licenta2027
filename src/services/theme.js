// theme.js
// Tema aplicației: „auto” (urmează setarea telefonului sau a laptopului), „deschisă” sau „întunecată”.
// Alegerea utilizatorului se ține în localStorage, iar tema se aplică prin atributul data-theme
// de pe <html>; culorile propriu-zise sunt în styles.css (variabilele CSS).
//
// Funcțiile de aici nu depind de browser decât prin argumentele lor, ca să poată fi testate în Node.

export const THEME_KEY = 'scarmonitor-theme';
export const PREFERENCES = ['auto', 'light', 'dark'];

// Culoarea barei de sus a telefonului, pentru fiecare temă (vezi <meta name="theme-color">)
export const THEME_COLORS = { light: '#c0607a', dark: '#a8466a' };

// Orice valoare necunoscută devine „auto”
export function normalizePreference(value) {
  return PREFERENCES.includes(value) ? value : 'auto';
}

// Tema efectivă („light” sau „dark”) pentru o preferință și setarea sistemului
export function resolveTheme(preference, systemPrefersDark) {
  if (preference === 'light') return 'light';
  if (preference === 'dark') return 'dark';
  return systemPrefersDark ? 'dark' : 'light';
}

// Următoarea preferință, la fiecare apăsare pe comutator: auto → deschisă → întunecată → auto
export function nextPreference(preference) {
  const index = PREFERENCES.indexOf(normalizePreference(preference));
  return PREFERENCES[(index + 1) % PREFERENCES.length];
}

// Etichetele în română, pentru butonul din antet
export const PREFERENCE_LABELS = {
  auto: 'automată',
  light: 'deschisă',
  dark: 'întunecată'
};

// Citește alegerea salvată; dacă browserul nu permite stocarea, rămâne „auto”
export function loadPreference(storage = globalThis.localStorage) {
  try {
    return normalizePreference(storage?.getItem(THEME_KEY));
  } catch {
    return 'auto';
  }
}

export function savePreference(preference, storage = globalThis.localStorage) {
  try {
    storage?.setItem(THEME_KEY, normalizePreference(preference));
  } catch {
    // stocarea poate fi blocată (de ex. mod privat): tema rămâne doar pentru sesiunea curentă
  }
}

// Aplică tema pe document: atributul data-theme și culoarea barei de sus
export function applyTheme(preference, systemPrefersDark, doc = globalThis.document) {
  const theme = resolveTheme(preference, systemPrefersDark);
  doc.documentElement.dataset.theme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  return theme;
}
