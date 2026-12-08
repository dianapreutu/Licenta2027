// GuardedLink.jsx
// Linkuri care, înainte să schimbe ecranul, întreabă paznicul din unsavedGuard.js
// dacă există modificări nesalvate. Dacă nu există, se comportă ca Link / NavLink obișnuite.

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { canLeave } from '../services/unsavedGuard.js';

// Interceptează clicul: oprește navigarea obișnuită, întreabă, apoi navighează doar dacă se poate
function useGuardedClick(to) {
  const navigate = useNavigate();
  return async event => {
    event.preventDefault();
    if (await canLeave()) navigate(to);
  };
}

export function GuardedLink({ to, ...props }) {
  const handleClick = useGuardedClick(to);
  return <Link to={to} {...props} onClick={handleClick} />;
}

export function GuardedNavLink({ to, ...props }) {
  const handleClick = useGuardedClick(to);
  return <NavLink to={to} {...props} onClick={handleClick} />;
}
