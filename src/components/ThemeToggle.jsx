// ThemeToggle.jsx
// Butonul rotund din antet care schimbă tema: de la întunecată la deschisă și invers.
// Pictograma arată tema la care treci: soarele în tema întunecată, luna în cea deschisă.
// La prima deschidere tema urmează setarea telefonului (automat) până la prima apăsare.

import { useEffect, useState } from 'react';
import { applyTheme, loadPreference, oppositeTheme, resolveTheme, savePreference } from '../services/theme.js';
import { useT } from '../i18n/LanguageContext.js';

const ICONS = {
  light: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4" />,
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
};

export default function ThemeToggle() {
  const t = useT();
  const [preference, setPreference] = useState(loadPreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Cât timp alegerea e „automată”, tema urmărește setarea sistemului
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const current = resolveTheme(preference, systemDark);
  const target = oppositeTheme(current);

  useEffect(() => {
    applyTheme(preference, systemDark);
  }, [preference, systemDark]);

  function handleClick() {
    savePreference(target);
    setPreference(target);
  }

  // Textul apare la trecerea cursorului (data-tip) și îl citesc cititoarele de ecran (aria-label)
  const label = t(target === 'light' ? 'theme.toLight' : 'theme.toDark');

  return (
    <button type="button" className="theme-toggle" onClick={handleClick} aria-label={label} data-tip={label}>
      {/* soare = „treci la tema deschisă”, lună = „treci la tema întunecată” */}
      <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[target === 'light' ? 'light' : 'dark']}</svg>
    </button>
  );
}
