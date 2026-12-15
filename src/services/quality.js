// quality.js
// Verificări simple de calitate pentru o poză, înainte să fie salvată:
// - luminozitatea: media luminii pixelilor (0 = negru, 255 = alb);
// - claritatea: varianța filtrului Laplace pe imaginea în tonuri de gri. Laplace scoate în evidență
//   marginile; o poză mișcată sau neclară are margini slabe, deci varianța e mică.
//
// Funcțiile de calcul sunt pure (primesc pixeli, întorc numere), ca să poată fi testate în Node.
// Doar measureBlob folosește browserul (canvas). Pragurile sunt PROVIZORII, alese euristic;
// avertizarea nu blochează salvarea, doar îl informează pe utilizator.

// Poza se micșorează la această lățime înainte de calcul: valorile devin comparabile între telefoane
// cu rezoluții diferite și calculul rămâne rapid.
export const ANALYSIS_WIDTH = 480;

export const QUALITY_LIMITS = {
  tooDark: 60,       // luminozitate medie sub această valoare: poză prea întunecată
  tooBright: 200,    // peste această valoare: poză supraexpusă
  blurry: 40         // varianța Laplace sub această valoare: poză neclară sau mișcată
};

// Tonuri de gri (0–255) din datele RGBA ale unui canvas: formula luminanței (Rec. 601)
export function toGrayscale(rgba, width, height) {
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];
  }
  return gray;
}

// Media tonurilor de gri
export function meanBrightness(gray) {
  if (gray.length === 0) return 0;
  let sum = 0;
  for (const value of gray) sum += value;
  return sum / gray.length;
}

// Varianța filtrului Laplace (nucleul 4-vecini: sus + jos + stânga + dreapta − 4 × centru),
// calculată pe pixelii interiori. Imaginile prea mici nu au interior: întoarce 0.
export function laplacianVariance(gray, width, height) {
  if (width < 3 || height < 3) return 0;
  let sum = 0;
  let sumSquares = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const value = gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width] - 4 * gray[i];
      sum += value;
      sumSquares += value * value;
      count++;
    }
  }
  const mean = sum / count;
  return sumSquares / count - mean * mean;
}

// Luminozitatea și claritatea din pixelii RGBA ai unei imagini
export function analyzePixels(rgba, width, height) {
  const gray = toGrayscale(rgba, width, height);
  return {
    brightness: meanBrightness(gray),
    sharpness: laplacianVariance(gray, width, height)
  };
}

// Judecă măsurătorile: lista de probleme găsite („dark”, „bright”, „blurry”); goală = poză bună
export function assessQuality({ brightness, sharpness }, limits = QUALITY_LIMITS) {
  const issues = [];
  if (brightness < limits.tooDark) issues.push('dark');
  if (brightness > limits.tooBright) issues.push('bright');
  if (sharpness < limits.blurry) issues.push('blurry');
  return issues;
}

// Textele de avertizare, în română
export const ISSUE_MESSAGES = {
  dark: 'Poza e prea întunecată. Fotografiază într-un loc mai luminos.',
  bright: 'Poza e prea luminoasă (supraexpusă). Evită blițul și lumina directă.',
  blurry: 'Poza pare neclară sau mișcată. Ține telefonul nemișcat și lasă-l să facă focus.'
};

// Analizează o poză (Blob): o micșorează pe un canvas și îi calculează luminozitatea și claritatea.
// Întoarce { brightness, sharpness, issues } sau null dacă browserul nu o poate citi.
export async function measureBlob(blob) {
  try {
    const bitmap = await createImageBitmap(blob);
    const width = Math.min(ANALYSIS_WIDTH, bitmap.width);
    const height = Math.max(1, Math.round(bitmap.height * (width / bitmap.width)));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const { data } = context.getImageData(0, 0, width, height);
    const metrics = analyzePixels(data, width, height);
    return { ...metrics, issues: assessQuality(metrics) };
  } catch {
    return null; // fără verificare, poza se poate salva oricum
  }
}
