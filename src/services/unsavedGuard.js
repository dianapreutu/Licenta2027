// unsavedGuard.js
// Un „paznic” al navigării: ecranul care are modificări nesalvate îl înregistrează, iar linkurile
// din aplicație îl întreabă înainte să schimbe ecranul. Un singur paznic e activ la un moment dat.

let guard = null;

// guardFn: o funcție care întoarce true (poți pleca) sau false (rămâi); poate fi asincronă.
// setUnsavedGuard(null) oprește paznicul.
export function setUnsavedGuard(guardFn) {
  guard = guardFn;
}

// Îl întreabă pe paznic dacă se poate pleca. Fără paznic, se poate mereu.
export async function canLeave() {
  return guard ? await guard() : true;
}
