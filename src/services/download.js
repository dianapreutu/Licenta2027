// download.js
// Descarcă un fișier pe dispozitiv (pe telefon ajunge în „Descărcări” / „Fișiere”).
// Folosit de backup (fișierul criptat) și de exportul măsurătorilor (CSV).

// Pe telefon, descărcarea unui fișier .json poate fi preluată de altă aplicație (de ex. aplicația
// producătorului) și fișierul să nu ajungă în „Descărcări”. Meniul de partajare al telefonului
// (WhatsApp, e-mail, Drive, „Salvează în Fișiere”) nu are problema asta.
// Întoarce fișierul de partajat sau null dacă browserul nu poate partaja fișiere.
export function shareableFile(blob, fileName) {
  if (typeof navigator === 'undefined' || !navigator.canShare || !navigator.share) return null;
  for (const type of [blob.type, 'text/plain']) {
    try {
      const file = new File([blob], fileName, { type });
      if (navigator.canShare({ files: [file] })) return file;
    } catch {
      // încercăm următorul tip
    }
  }
  return null;
}

// Telefon sau tabletă (ecran tactil principal)
export function isTouchDevice() {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true;
}

// Deschide meniul de partajare. Anularea de către utilizator nu e o eroare.
export async function shareFile(file) {
  try {
    await navigator.share({ files: [file], title: file.name });
    return true;
  } catch (error) {
    return error?.name === 'AbortError';
  }
}

export function downloadFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
