// history.js
// Calcule pe lista de poze, folosite de ecranul Evoluție.
// Pozele primite sunt deja ordonate, cele mai noi primele (vezi getAllPhotos).

import { daysBetween } from './format.js';

// Rezumatul: de câte zile monitorizezi, câte poze ai, câte au contur, când a fost ultima poză.
export function summarize(photos, now = new Date()) {
  if (photos.length === 0) return null;
  const newest = photos[0].createdAt;
  const oldest = photos[photos.length - 1].createdAt;
  return {
    days: daysBetween(oldest, now.toISOString()) + 1,
    count: photos.length,
    measured: photos.filter(photo => photo.area).length,
    sinceLast: daysBetween(newest, now.toISOString())
  };
}
