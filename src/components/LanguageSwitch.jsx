// LanguageSwitch.jsx
// Comutatorul de limbă din antet: RO | EN. Limba activă e evidențiată.

import { useLanguage } from '../i18n/LanguageContext.js';
import { LANGUAGES } from '../i18n/store.js';

export default function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="language-switch" role="group" aria-label={t('language.label')}>
      {LANGUAGES.map(code => (
        <button
          key={code}
          type="button"
          className={code === language ? 'active' : ''}
          aria-pressed={code === language}
          onClick={() => setLanguage(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
