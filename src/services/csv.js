// csv.js
// Transformă măsurătorile pozelor într-un tabel CSV, pentru analiza din Excel sau Python.
//
// - separatorul este virgula, standardul pentru CSV (se deschide direct în Excel și în Python);
//   valorile nu conțin virgule, deci nu e nevoie de ghilimele;
// - suprafața și lungimea în pixeli sunt numere întregi; valorile în mm au o zecimală, cu punct zecimal
//   (nu virgulă), deci nu se încurcă cu separatorul;
// - pozele sunt în ordine cronologică (cea mai veche prima), cum se citesc într-un grafic.

import { toMillimetres } from './calibration.js';

const COLUMNS = [
  'data', 'ora', 'sursa', 'suprafata_px2', 'lungime_px', 'latime_poza_px', 'inaltime_poza_px',
  'mm_per_px', 'suprafata_mm2', 'lungime_mm'
];

export function photosToCsv(photos) {
  const rows = [...photos]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(photo => {
      const date = new Date(photo.createdAt);
      const mm = toMillimetres(photo); // gol pentru pozele necalibrate
      return [
        date.toLocaleDateString('sv-SE'),                     // „2026-11-23”, ușor de sortat
        date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }),
        photo.source,
        round(photo.area),
        round(photo.length),
        photo.imageWidth ?? '',
        photo.imageHeight ?? '',
        photo.mmPerPx ? Number(photo.mmPerPx.toFixed(6)) : '',   // punct zecimal, ca să nu se încurce cu virgula CSV
        mm ? mm.areaMm2.toFixed(1) : '',
        mm ? mm.lengthMm.toFixed(1) : ''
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
