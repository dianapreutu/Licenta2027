// PhotoDetailPage.jsx
// Ecranul unei poze: poza mare cu conturul desenat, data, sursa, măsurătorile și ștergerea.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deletePhoto, getPhoto } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDate } from '../services/format.js';
import { useConfirm } from '../components/ConfirmDialog.jsx';
import { toMillimetres } from '../services/calibration.js';
import { ISSUE_MESSAGES } from '../services/quality.js';

export default function PhotoDetailPage() {
  const { id } = useParams(); // id-ul pozei, din adresa /poza/:id
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(undefined); // undefined = se încarcă; null = nu există
  const imageUrl = useObjectUrl(photo?.blob);

  useEffect(() => {
    getPhoto(Number(id)).then(found => setPhoto(found ?? null));
  }, [id]);

  const [confirmDialog, confirm] = useConfirm();

  async function handleDelete() {
    const ok = await confirm({
      title: 'Ștergi poza?',
      message: 'Poza și conturul desenat pe ea vor fi șterse definitiv.',
      confirmLabel: 'Șterge'
    });
    if (ok) {
      await deletePhoto(photo.id);
      navigate('/istoric');
    }
  }

  const mm = toMillimetres(photo); // null dacă poza nu e calibrată sau nu are contur

  if (photo === undefined) return null;
  if (photo === null) {
    return (
      <section className="empty-state">
        <p className="empty-title">Poza nu mai există</p>
        <button className="btn" onClick={() => navigate('/istoric')}>Înapoi la istoric</button>
      </section>
    );
  }

  return (
    <section>
      {confirmDialog}
      <button className="link-back" onClick={() => navigate('/istoric')}>‹ Istoric</button>

      {imageUrl && (
        <div className="contour-wrapper">
          <img src={imageUrl} alt="Poza cicatricii" />
          {/* Conturul salvat, desenat peste poză. viewBox = mărimea pozei originale,
              deci punctele se potrivesc indiferent de mărimea ecranului. */}
          {photo.contour && (
            <svg
              className="contour-overlay"
              viewBox={`0 0 ${photo.imageWidth} ${photo.imageHeight}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points={photo.contour.map(p => `${p.x},${p.y}`).join(' ')} />
            </svg>
          )}
        </div>
      )}

      <div className="detail-card">
        <div className="detail-row">
          <span className="muted">Data</span>
          <span>{formatDate(photo.createdAt)}</span>
        </div>
        <div className="detail-row">
          <span className="muted">Sursa</span>
          <span>{photo.source === 'galerie' ? 'Încărcată din galerie' : 'Cameră, cu ghidaj'}</span>
        </div>
        {photo.quality ? (
          <div className="detail-row">
            <span className="muted">Calitatea pozei</span>
            <span>{photo.quality.issues.length === 0 ? 'bună' : 'nesigură'}</span>
          </div>
        ) : null}
        {photo.mmPerPx ? (
          <div className="detail-row">
            <span className="muted">Calibrare</span>
            <span>{photo.mmPerPx.toLocaleString('ro-RO', { maximumFractionDigits: 4 })} mm / pixel</span>
          </div>
        ) : null}
        {mm ? (
          <>
            <div className="detail-row">
              <span className="muted">Suprafață</span>
              <span>{formatMm(mm.areaMm2)} mm² <span className="muted">({formatNumber(photo.area)} px²)</span></span>
            </div>
            <div className="detail-row">
              <span className="muted">Lungime</span>
              <span>{formatMm(mm.lengthMm)} mm <span className="muted">({formatNumber(photo.length)} px)</span></span>
            </div>
          </>
        ) : (
        <div className="detail-row">
          <span className="muted">Suprafață relativă</span>
          <span>{photo.area ? `${formatNumber(photo.area)} px²` : 'Conturul nu este desenat încă'}</span>
        </div>
        )}
        {!mm && photo.length ? (
          <div className="detail-row">
            <span className="muted">Lungime relativă</span>
            <span>{formatNumber(photo.length)} px</span>
          </div>
        ) : null}
      </div>

      {photo.area && !mm ? (
        <p className="hint">
          Valorile sunt relative, în pixeli: pot fi comparate doar între poze făcute
          de la aceeași distanță și din același unghi. Prin calibrarea scării cu un obiect de referință, valorile se exprimă în milimetri.
        </p>
      ) : null}

      {photo.quality && photo.quality.issues.length > 0 ? (
        <p className="hint">
          {photo.quality.issues.map(issue => ISSUE_MESSAGES[issue]).join(' ')} Măsurătorile ei pot fi mai puțin precise.
        </p>
      ) : null}

      <button className="btn btn-full" onClick={() => navigate(`/poza/${photo.id}/calibrare`)}>
        {photo.mmPerPx ? 'Recalibrează scara' : 'Calibrează scara'}
      </button>

      <div className="actions">
        <button className="btn btn-danger" onClick={handleDelete}>Șterge poza</button>
        <button className="btn btn-primary" onClick={() => navigate(`/poza/${photo.id}/contur`)}>
          {photo.contour ? 'Modifică conturul' : 'Desenează conturul'}
        </button>
      </div>
    </section>
  );
}

// 36.44 → „36,4”; 1234.5 → „1.235”
function formatMm(value) {
  const digits = value < 100 ? 1 : 0;
  return value.toLocaleString('ro-RO', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// 12345.6 → „12.346” (cu separatorul de mii din română)
function formatNumber(value) {
  return Math.round(value).toLocaleString('ro-RO');
}
