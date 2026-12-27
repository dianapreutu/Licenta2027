// LanguageContext.js
// Contextul React cu limba curentă. Folosire într-un ecran: const t = useT(); t('home.latest')

import { createContext, useContext } from 'react';

export const LanguageContext = createContext(null);

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage trebuie folosit în interiorul <LanguageProvider>.');
  return value;
}

export function useT() {
  return useLanguage().t;
}
