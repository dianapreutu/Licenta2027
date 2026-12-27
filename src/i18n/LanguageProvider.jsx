// LanguageProvider.jsx
// Ține limba în starea React și o sincronizează cu store.js. La schimbare, ecranele se redesenează.

import { useCallback, useMemo, useState } from 'react';
import { LanguageContext } from './LanguageContext.js';
import { getLanguage, saveLanguage, setCurrentLanguage, translate } from './store.js';

export default function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getLanguage);

  const setLanguage = useCallback(next => {
    const applied = setCurrentLanguage(next); // întâi store-ul, ca funcțiile simple să vadă limba nouă
    saveLanguage(applied);
    setLanguageState(applied);
  }, []);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key, params) => translate(key, params, language)
  }), [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
