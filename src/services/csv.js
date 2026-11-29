// csv.js
// Transformă măsurătorile pozelor într-un tabel CSV, pentru analiza din Excel sau Python.
//
// - separatorul este virgula, standardul pentru CSV (se deschide direct în Excel și în Python);
//   valorile nu conțin virgule, deci nu e nevoie de ghilimele;
// - suprafața și lungimea sunt rotunjite la numere întregi, deci nu apar probleme cu virgula zecimală;
// - pozele sunt în ordine cronologică (cea mai veche prima), cum se citesc într-un grafic.

const COLUMNS = ['data', 'ora', 'sursa', 'suprafata_px2', 'lungime_px', 'latime_poza_px', 'inaltime_poza_px'];

export function photosToCsv(photos) {
  const rows = [...photos]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(photo => {
      const date = new Date(photo.createdAt);
      return [
        date.toLocaleDateString('sv-SE'),                     // „2026-11-23”, ușor de sortat
        date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }),
        photo.source,
        round(photo.area),
        round(photo.length),
        photo.imageWidth ?? '',
        photo.imageHeight ?? ''
      ];
    });

  const lines = [COLUMNS, ...rows].map(row => row.join(','));
  // „﻿” la început îi spune lui Excel că fișierul are diacritice (UTF-8)
  return new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
}

// Celulă goală pentru pozele fără contur
function round(value) {
  return value ? Math.round(value) : '';
}
