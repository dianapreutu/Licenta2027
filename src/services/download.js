// download.js
// Descarcă un fișier pe dispozitiv (pe telefon ajunge în „Descărcări” / „Fișiere”).
// Folosit de backup (fișierul criptat) și de exportul măsurătorilor (CSV).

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
