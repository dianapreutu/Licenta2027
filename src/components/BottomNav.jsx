// BottomNav.jsx
// Bara de navigare fixată jos, cu cele patru secțiuni ale aplicației.

import { GuardedNavLink } from './GuardedLink.jsx';
import { useT } from '../i18n/LanguageContext.js';

const ITEMS = [
  { to: '/', label: 'nav.home', icon: <path d="M4 11l8-7 8 7 M6 9.5V20h4.5v-5h3v5H18V9.5" /> },
  { to: '/istoric', label: 'nav.history', icon: <path d="M4 5h16v14H4z M4 15l4-4 4 4 3-3 5 5" /> },
  { to: '/evolutie', label: 'nav.evolution', icon: <path d="M4 19V5 M4 19h16 M7 15l4-5 3 3 5-6" /> },
  { to: '/jurnal', label: 'nav.journal', icon: <path d="M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4" /> }
];

export default function BottomNav() {
  const t = useT();
  return (
    <nav className="bottom-nav">
      {ITEMS.map(item => (
        // NavLink (aici cu gardă) adaugă automat clasa „active” pe secțiunea deschisă
        <GuardedNavLink key={item.to} to={item.to} end={item.to === '/'} className="bottom-nav-item">
          <svg viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg>
          <span>{t(item.label)}</span>
        </GuardedNavLink>
      ))}
    </nav>
  );
}
