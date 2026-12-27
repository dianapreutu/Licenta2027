// main.jsx
// Punctul de pornire: React afișează componenta <App /> în <div id="root">.

import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import LanguageProvider from './i18n/LanguageProvider.jsx';
import { getLanguage, setCurrentLanguage } from './i18n/store.js';
import { requestPersistentStorage } from './services/storage.js';
import './fonts.css';
import './styles.css';
import './redesign.css';
import { applyTheme, loadPreference } from './services/theme.js';

// Limba salvată se pune pe <html lang="..."> de la început (pentru cititoarele de ecran)
setCurrentLanguage(getLanguage());

// Tema se aplică înainte de prima afișare, ca să nu apară o clipire pe fundal deschis
applyTheme(loadPreference(), window.matchMedia('(prefers-color-scheme: dark)').matches);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* HashRouter: adresele arată ca .../#/camera, ceea ce merge pe GitHub Pages */}
    <HashRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </HashRouter>
  </React.StrictMode>
);

// Cerem browserului să nu șteargă singur pozele și jurnalul (vezi storage.js)
requestPersistentStorage();

// Service worker-ul (funcționare fără internet) se activează doar în versiunea publicată,
// ca să nu încurce în timpul dezvoltării.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`);
}
