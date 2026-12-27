// PhotoDetailPage.jsx
// Ecranul unei poze: poza mare cu conturul desenat, data, sursa, măsurătorile și ștergerea.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deletePhoto, getPhoto } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDate } from '../services/format.js';
import { useConfirm } from '../components/ConfirmDialog.jsx';
import { toMillimetres } from '../services/calibration.js';
import { issueMessage } from '../services/quality.js';
import { getLocale } from '../i18n/store.js';
import { useT } from '../i18n/LanguageContext.js';

export default function PhotoDetailPage() {
  const t = useT();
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
      title: t('detail.deleteTitle'),
      message: t('detail.deleteMessage'),
      confirmLabel: t('common.delete')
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
        <p className="empty-title">{t('photo.notFound')}</p>
        <button className="btn" onClick={() => navigate('/istoric')}>{t('photo.backToHistory')}</button>
      </section>
    );
  }

  return (
    <section>
      {confirmDialog}
      <button className="link-back" onClick={() => navigate('/istoric')}>{t('detail.back')}</button>

      {imageUrl && (
        <div className="contour-wrapper">
          <img src={imageUrl} alt={t('photo.alt')} />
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
          <span className="muted">{t('detail.date')}</span>
          <span>{formatDate(photo.createdAt)}</span>
        </div>
        <div className="detail-row">
          <span className="muted">{t('detail.source')}</span>
          <span>{photo.source === 'galerie' ? t('detail.sourceGallery') : t('detail.sourceCamera')}</span>
        </div>
        {photo.quality ? (
          <div className="detail-row">
            <span className="muted">{t('detail.quality')}</span>
            <span>{photo.quality.issues.length === 0 ? t('detail.qualityGood') : t('detail.qualityUncertain')}</span>
          </div>
        ) : null}
        {photo.mmPerPx ? (
          <div className="detail-row">
            <span className="muted">{t('detail.calibration')}</span>
            <span>{photo.mmPerPx.toLocaleString(getLocale(), { maximumFractionDigits: 4 })} mm / pixel</span>
          </div>
        ) : null}
        {mm ? (
          <>
            <div className="detail-row">
              <span className="muted">{t('detail.area')}</span>
              <span>{formatMm(mm.areaMm2)} mm² <span className="muted">({formatNumber(photo.area)} px²)</span></span>
            </div>
            <div className="detail-row">
              <span className="muted">{t('detail.length')}</span>
              <span>{formatMm(mm.lengthMm)} mm <span className="muted">({formatNumber(photo.length)} px)</span></span>
            </div>
          </>
        ) : (
        <div className="detail-row">
          <span className="muted">{t('detail.relativeArea')}</span>
          <span>{photo.area ? `${formatNumber(photo.area)} px²` : t('detail.noContour')}</span>
        </div>
        )}
        {!mm && photo.length ? (
          <div className="detail-row">
            <span className="muted">{t('detail.relativeLength')}</span>
            <span>{formatNumber(photo.length)} px</span>
          </div>
        ) : null}
      </div>

      {photo.area && !mm ? (
        <p className="hint">{t('detail.relativeHint')}</p>
      ) : null}

      {photo.quality && photo.quality.issues.length > 0 ? (
        <p className="hint">
          {t('detail.lowQuality', { issues: photo.quality.issues.map(issueMessage).join(' ') })}
        </p>
      ) : null}

      <button className="btn btn-full" onClick={() => navigate(`/poza/${photo.id}/calibrare`)}>
        {photo.mmPerPx ? t('detail.recalibrate') : t('detail.calibrate')}
      </button>

      <div className="actions">
        <button className="btn btn-danger" onClick={handleDelete}>{t('detail.deletePhoto')}</button>
        <button className="btn btn-primary" onClick={() => navigate(`/poza/${photo.id}/contur`)}>
          {photo.contour ? t('detail.editContour') : t('detail.drawContour')}
        </button>
      </div>
    </section>
  );
}

// 36.44 → „36,4”; 1234.5 → „1.235”
function formatMm(value) {
  const digits = value < 100 ? 1 : 0;
  return value.toLocaleString(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// 12345.6 → „12.346” în română, „12,346” în engleză (separatorul de mii urmează limba)
function formatNumber(value) {
  return Math.round(value).toLocaleString(getLocale());
}
