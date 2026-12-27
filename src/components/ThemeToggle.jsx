// ThemeToggle.jsx
// Butonul rotund din antet care schimbă tema: automată → deschisă → întunecată.

import { useEffect, useState } from 'react';
import { applyTheme, loadPreference, nextPreference, savePreference } from '../services/theme.js';
import { useT } from '../i18n/LanguageContext.js';

// Câte o pictogramă pentru fiecare stare: automat (monitor), soare, lună
const ICONS = {
  auto: <path d="M4 5h16v11H4z M9 20h6 M12 16v4" />,
  light: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4" />,
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
};

export default function ThemeToggle() {
  const t = useT();
  const [preference, setPreference] = useState(loadPreference);

  // Aplică tema la fiecare schimbare; în „auto” o urmărește și pe cea a sistemului
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => applyTheme(preference, query.matches);
    apply();
    if (preference !== 'auto') return undefined;
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [preference]);

  function handleClick() {
    const next = nextPreference(preference);
    savePreference(next);
    setPreference(next);
  }

  const label = t('theme.label', { state: t(`theme.${preference}`) });

  return (
    <button type="button" className="theme-toggle" onClick={handleClick} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[preference]}</svg>
    </button>
  );
}
