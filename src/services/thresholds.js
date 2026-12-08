// thresholds.js
// Pragurile de variație ale măsurătorii și compararea a două măsurători.
//
// O măsurătoare (suprafață, lungime) variază puțin chiar dacă cicatricea nu se schimbă:
// din cauza fotografierii și a felului în care e desenat conturul. Pragul spune cât de mare
// trebuie să fie diferența dintre două poze ca să o putem socoti o schimbare reală.
//
// Valorile vin din experimentele de repetabilitate: prag = 2,77 × CV, unde CV = abaterea standard
// împărțită la medie. Se scriu ca fracție: 18% se scrie 0.18. Cât timp sunt null, pragul nu e stabilit.
//
// Valorile de acum sunt PROVIZORII. Provin dintr-un experiment simulat (8 variante ale unei
// fotografii, cu rotire, distanță, lumină și claritate schimbate) și vor fi înlocuite cu cele
// obținute pe fotografii reale. Pentru suprafață pragul e mare, pentru că suprafața în pixeli
// crește cu pătratul distanței; lungimea e mai stabilă.

export const THRESHOLDS = {
  area: 0.36,
  length: 0.11
};

// Compară două valori ale aceleiași măsurători.
// Întoarce:
//   change      schimbarea ca fracție din valoarea „înainte” (−0.25 înseamnă o scădere de 25%)
//   significant true dacă schimbarea depășește pragul, false dacă e în limita variației,
//               null dacă pragul nu e stabilit sau valorile lipsesc
export function compareMeasurement(before, after, threshold) {
  if (!isPositive(before) || !isPositive(after)) {
    return { change: null, significant: null };
  }
  const change = (after - before) / before;
  if (!isPositive(threshold)) {
    return { change, significant: null };
  }
  return { change, significant: Math.abs(change) >= threshold };
}

// Schimbarea ca procent întreg, cu semn: „+12%”, „−25%”, „0%”
export function formatChange(change) {
  const percent = Math.round(change * 100);
  if (percent > 0) return `+${percent}%`;
  if (percent < 0) return `−${Math.abs(percent)}%`;
  return '0%';
}

function isPositive(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}
