// backupReminder.js
// Hotărăște când are sens să-i amintim utilizatorului să facă un backup.
// Datele stau doar pe telefon, deci un backup rar înseamnă risc: reamintirea apare după 30 de zile
// sau după 10 poze noi de la ultimul export (sau, dacă nu s-a făcut niciun export, de la prima poză).

const KEY = 'scar-monitor-last-backup';
export const REMINDER_DAYS = 30;
export const REMINDER_PHOTOS = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

// Se apelează după un export reușit
export function markBackupDone(now = new Date(), storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, now.toISOString());
  } catch {
    // nu putem ține minte; reamintirea va mai apărea, nu e o problemă
  }
}

// Data ultimului export (șir ISO) sau null
export function lastBackupAt(storage = globalThis.localStorage) {
  try {
    return storage.getItem(KEY);
  } catch {
    return null;
  }
}

// Returnează null (nu e nevoie de reamintire) sau { reason: 'days' | 'photos', days, photos }
export function backupReminder(photos, lastBackup, now = new Date()) {
  if (!photos || photos.length === 0) return null;
  const times = photos.map(photo => new Date(photo.createdAt).getTime());
  const since = lastBackup ? new Date(lastBackup).getTime() : Math.min(...times);
  const days = Math.floor((now.getTime() - since) / DAY_MS);
  const newPhotos = lastBackup ? times.filter(time => time > since).length : photos.length;

  if (newPhotos === 0) return null; // nimic nou de salvat
  if (newPhotos >= REMINDER_PHOTOS) return { reason: 'photos', days, photos: newPhotos };
  if (days >= REMINDER_DAYS) return { reason: 'days', days, photos: newPhotos };
  return null;
}
