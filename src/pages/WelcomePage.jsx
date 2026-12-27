// WelcomePage.jsx
// Pagina de început: apare la prima deschidere a aplicației.
// Poate fi redeschisă oricând, apăsând pe sigla din antet.

import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { markWelcomeSeen } from '../services/welcome.js';
import { useT } from '../i18n/LanguageContext.js';
import LanguageSwitch from '../components/LanguageSwitch.jsx';

const FEATURES = [
  {
    id: 'f1',
    icon: <path d="M4 7h3l2-2h6l2 2h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" />
  },
  {
    id: 'f2',
    icon: <path d="M4 19V5 M4 19h16 M7 15l4-5 3 3 5-6" />
  },
  {
    id: 'f3',
    icon: <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M11 18h2" />
  }
];

export default function WelcomePage() {
  const t = useT();
  const navigate = useNavigate();

  function handleStart() {
    markWelcomeSeen();
    navigate('/');
  }

  return (
    <div className="welcome">
      <div className="welcome-lang"><LanguageSwitch /></div>
      <div className="welcome-inner">
        <Logo size={112} animated className="welcome-logo" />

        <p className="welcome-name">{t('welcome.name')}</p>
        <h1 className="welcome-title">{t('welcome.title')}</h1>
        <p className="welcome-lead">
          {t('welcome.lead')}
        </p>

        <ul className="welcome-features">
          {FEATURES.map(feature => (
            <li key={feature.id}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{feature.icon}</svg>
              <div>
                <strong>{t(`welcome.${feature.id}.title`)}</strong>
                <span>{t(`welcome.${feature.id}.text`)}</span>
              </div>
            </li>
          ))}
        </ul>

        <button className="btn btn-primary btn-full welcome-start" onClick={handleStart}>
          {t('welcome.start')}
        </button>
        <p className="welcome-note">
          {t('welcome.disclaimer')}
        </p>
      </div>
    </div>
  );
}
