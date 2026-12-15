// storage.js
// Salvează datele local, în browserul telefonului, folosind IndexedDB.
// Datele nu pleacă pe internet: rămân doar pe dispozitivul utilizatorului.
//
// Baza de date are trei „tabele” (object stores):
// - photos:   pozele cicatricii;
// - care:     îngrijirile (de ex. „gel cu silicon”, cu data de început și de sfârșit);
// - symptoms: simptomele notate de utilizator (iritație, durere, tensiune, 1–10).

const DB_NAME = 'scar-monitor';
const DB_VERSION = 2; // versiunea 2 a adăugat tabelele pentru îngrijiri și simptome

export const STORE_PHOTOS = 'photos';
export const STORE_CARE = 'care';
export const STORE_SYMPTOMS = 'symptoms';

// Deschide baza de date. La prima rulare (sau la o versiune nouă), creează tabelele lipsă.
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      // Fiecare înregistrare primește automat un id unic (1, 2, 3, ...)
      for (const name of [STORE_PHOTOS, STORE_CARE, STORE_SYMPTOMS]) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id', autoIncrement: true });
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ---------- Funcții generale, folosite de toate tabelele ----------

// Rulează o singură operație pe un tabel și întoarce rezultatul.
async function run(storeName, mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Întoarce toate înregistrările dintr-un tabel, ordonate descrescător după un câmp de tip dată.
async function getAllSorted(storeName, dateField) {
  const items = await run(storeName, 'readonly', store => store.getAll());
  return items.sort((a, b) => b[dateField].localeCompare(a[dateField]));
}

function remove(storeName, id) {
  return run(storeName, 'readwrite', store => store.delete(id));
}

// ---------- Folosite de backup (export / import) ----------

// Toate datele din aplicație, ca să poată fi exportate.
export async function getEverything() {
  const [photos, care, symptoms] = await Promise.all([
    run(STORE_PHOTOS, 'readonly', store => store.getAll()),
    run(STORE_CARE, 'readonly', store => store.getAll()),
    run(STORE_SYMPTOMS, 'readonly', store => store.getAll())
  ]);
  return { photos, care, symptoms };
}

// Scrie datele importate.
// - replace = true: șterge mai întâi tot ce există, apoi pune datele din fișier;
// - replace = false: le adaugă pe lângă cele existente (cu id-uri noi).
// Totul se face într-o singură tranzacție: dacă ceva nu merge, nu se schimbă nimic.
export async function writeEverything({ photos, care, symptoms }, replace) {
  const db = await openDatabase();
  const stores = [STORE_PHOTOS, STORE_CARE, STORE_SYMPTOMS];

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(stores, 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);

    const items = { [STORE_PHOTOS]: photos, [STORE_CARE]: care, [STORE_SYMPTOMS]: symptoms };
    for (const name of stores) {
      const store = transaction.objectStore(name);
      if (replace) store.clear();
      for (const item of items[name]) {
        const { id, ...withoutId } = item;
        // la înlocuire păstrăm id-urile originale; la adăugare primesc id-uri noi
        store.add(replace ? item : withoutId);
      }
    }
  });
}

// Șterge toate datele din aplicație (poze, îngrijiri, simptome), într-o singură tranzacție.
export async function deleteEverything() {
  const db = await openDatabase();
  const stores = [STORE_PHOTOS, STORE_CARE, STORE_SYMPTOMS];

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(stores, 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    for (const name of stores) transaction.objectStore(name).clear();
  });
}

// Cere browserului să păstreze datele aplicației permanent.
// Fără asta, browserul le poate șterge singur când telefonul rămâne fără spațiu.
// Unele browsere aprobă automat, altele doar pentru aplicațiile instalate sau folosite des.
export async function requestPersistentStorage() {
  if (!navigator.storage || !navigator.storage.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

// ---------- Poze ----------

// Salvează o poză nouă.
// - blob: imaginea propriu-zisă;
// - takenAt: data la care a fost făcută poza (implicit: acum);
// - source: „camera” (făcută cu ghidaj în aplicație) sau „galerie” (încărcată);
// - quality: { brightness, sharpness, issues } din verificarea calității (quality.js), sau null.
export function savePhoto(blob, { takenAt, source = 'camera', quality = null } = {}) {
  const photo = {
    blob: blob,
    createdAt: takenAt ?? new Date().toISOString(),
    source: source,
    // Completate după desenarea conturului (ContourPage) și, mai târziu, verificarea calității:
    contour: null,  // punctele conturului desenat de utilizator
    area: null,     // suprafața în pixeli pătrați
    length: null,   // lungimea în pixeli
    quality: quality // luminozitate, claritate și problemele găsite (quality.js)
  };
  return run(STORE_PHOTOS, 'readwrite', store => store.add(photo)); // întoarce id-ul nou
}

// Toate pozele, cele mai noi primele.
export function getAllPhotos() {
  return getAllSorted(STORE_PHOTOS, 'createdAt');
}

// O singură poză, după id.
export function getPhoto(id) {
  return run(STORE_PHOTOS, 'readonly', store => store.get(id));
}

export function deletePhoto(id) {
  return remove(STORE_PHOTOS, id);
}

// Modifică doar câmpurile date ale unei poze (de ex. conturul și suprafața), restul rămân la fel.
export async function updatePhoto(id, changes) {
  const photo = await getPhoto(id);
  if (!photo) throw new Error('Poza nu mai există.');
  return run(STORE_PHOTOS, 'readwrite', store => store.put({ ...photo, ...changes }));
}

// ---------- Îngrijiri ----------

// care = { name: 'Gel cu silicon', startDate: '2026-10-10', endDate: null, notes: '' }
export function addCare(care) {
  return run(STORE_CARE, 'readwrite', store => store.add(care));
}

export function getAllCare() {
  return getAllSorted(STORE_CARE, 'startDate');
}

// Modifică doar câmpurile date ale unei îngrijiri (de ex. data de sfârșit), restul rămân la fel.
export async function updateCare(id, changes) {
  const care = await run(STORE_CARE, 'readonly', store => store.get(id));
  if (!care) throw new Error('Îngrijirea nu mai există.');
  return run(STORE_CARE, 'readwrite', store => store.put({ ...care, ...changes }));
}

export function deleteCare(id) {
  return remove(STORE_CARE, id);
}

// ---------- Simptome ----------

// symptom = { date: '2026-11-04', itch: 3, pain: 1, tightness: 2, notes: '' }
export function addSymptom(symptom) {
  return run(STORE_SYMPTOMS, 'readwrite', store => store.add(symptom));
}

export function getAllSymptoms() {
  return getAllSorted(STORE_SYMPTOMS, 'date');
}

export function deleteSymptom(id) {
  return remove(STORE_SYMPTOMS, id);
}
