// PhotoCard.jsx
// Un card din istoric: poza, data și sursa ei. La atingere, deschide ecranul pozei.

import { Link } from 'react-router-dom';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDate, formatShortDay } from '../services/format.js';
import { getLocale } from '../i18n/store.js';
import { useT } from '../i18n/LanguageContext.js';

export default function PhotoCard({ photo }) {
  const t = useT();
  // Transformă imaginea salvată (Blob) într-o adresă pe care <img> o poate afișa
  const imageUrl = useObjectUrl(photo.blob);

  return (
    <li className="photo-card">
      <Link to={`/poza/${photo.id}`}>
        {imageUrl && <img src={imageUrl} alt={t('card.alt', { date: formatDate(photo.createdAt) })} />}
        <div className="photo-date">
          {formatShortDay(photo.createdAt)}
          {/* Pozele încărcate din galerie sunt marcate, pentru că nu au avut ghidaj */}
          {photo.source === 'galerie' && <span className="badge">{t('card.gallery')}</span>}
        {/* Suprafața, dacă a fost desenat conturul */}
        {photo.area ? (
          <span className="photo-area">{Math.round(photo.area).toLocaleString(getLocale())} px²</span>
        ) : null}
        </div>
      </Link>
    </li>
  );
}
