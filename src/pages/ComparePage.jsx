// ComparePage.jsx
// Comparația înainte/după: două poze suprapuse, cu o bară care se trage cu degetul.
// În stânga barei se vede poza „înainte”, în dreapta poza „după”.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllPhotos } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDay, formatShortDay } from '../services/format.js';
import { THRESHOLDS, compareMeasurement, formatChange } from '../services/thresholds.js';
import { measurementValue, formatMeasurement } from '../services/calibration.js';
import { useT } from '../i18n/LanguageContext.js';

export default function ComparePage() {
  const t = useT();
  const [photos, setPhotos] = useState(null); // null cât timp se încarcă
  const [beforeId, setBeforeId] = useState(null);
  const [afterId, setAfterId] = useState(null);
  const [position, setPosition] = useState(50); // unde e bara, în procente din lățime

  // Implicit: prima poză față de ultima
  useEffect(() => {
    getAllPhotos().then(all => {
      setPhotos(all);
      if (all.length >= 2) {
        setBeforeId(all[all.length - 1].id);
        setAfterId(all[0].id);
      }
    });
  }, []);

  if (!photos) return null;

  if (photos.length < 2) {
    return (
      <section className="empty-state">
        <p className="empty-title">{t('compare.needTwoTitle')}</p>
        <p className="muted">{t('compare.needTwoText')}</p>
        <Link to="/camera" className="btn btn-primary">{t('history.takePhoto')}</Link>
      </section>
    );
  }

  const before = photos.find(photo => photo.id === beforeId);
  const after = photos.find(photo => photo.id === afterId);

  return (
    <section>
      <h2 className="page-title">{t('compare.title')}</h2>

      <div className="field-row">
        <PhotoSelect label={t('compare.before')} photos={photos} value={beforeId} onChange={setBeforeId} />
        <PhotoSelect label={t('compare.after')} photos={photos} value={afterId} onChange={setAfterId} />
      </div>

      <CompareSlider before={before} after={after} position={position} onChange={setPosition} />
      <p className="hint">{t('compare.dragHint')}</p>

      <AreaDifference before={before} after={after} />
    </section>
  );
}

// Lista din care alegi o poză, după dată
function PhotoSelect({ label, photos, value, onChange }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={e => onChange(Number(e.target.value))}>
        {photos.map(photo => (
          <option key={photo.id} value={photo.id}>{formatShortDay(photo.createdAt)}</option>
        ))}
      </select>
    </label>
  );
}

// Cele două poze, una peste alta. Poza „înainte” e tăiată (clip-path) până la bară.
function CompareSlider({ before, after, position, onChange }) {
  const t = useT();
  const beforeUrl = useObjectUrl(before.blob);
  const afterUrl = useObjectUrl(after.blob);

  return (
    <div className="compare">
      {afterUrl && <img className="compare-after" src={afterUrl} alt={t('compare.afterAlt', { date: formatDay(after.createdAt) })} />}
      {beforeUrl && (
        <img
          className="compare-before"
          src={beforeUrl}
          alt={t('compare.beforeAlt', { date: formatDay(before.createdAt) })}
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />
      )}
      <span className="compare-label compare-label-left">{t('compare.before')}</span>
      <span className="compare-label compare-label-right">{t('compare.after')}</span>
      <span className="compare-line" style={{ left: `${position}%` }} aria-hidden="true" />
      {/* Un slider obișnuit, invizibil, întins peste toată poza: îl tragi oriunde pe poză */}
      <input
        className="compare-range"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={e => onChange(Number(e.target.value))}
        aria-label={t('compare.barLabel')}
      />
    </div>
  );
}

// Diferența dintre cele două poze, dacă amândouă au contur.
// Procentul apare doar dacă schimbarea depășește pragul de variație al măsurătorii;
// sub prag, diferența se încadrează în variația normală a măsurătorii.
function AreaDifference({ before, after }) {
  const t = useT();
  if (!before.area || !after.area) {
    return <p className="muted">{t('compare.noContour')}</p>;
  }

  // În milimetri doar dacă ambele poze sunt calibrate; altfel în pixeli
  const bothCalibrated = Boolean(before.mmPerPx && after.mmPerPx);
  const area = () => ({
    before: measurementValue(before, 'area', bothCalibrated),
    after: measurementValue(after, 'area', bothCalibrated)
  });
  const length = () => ({
    before: measurementValue(before, 'length', bothCalibrated),
    after: measurementValue(after, 'length', bothCalibrated)
  });
  const areas = area();
  const lengths = length();

  return (
    <>
      <div className="detail-card">
        <MeasurementRow
          label={t('compare.area')}
          unit={areas.before.unit}
          before={areas.before.value}
          after={areas.after.value}
          threshold={THRESHOLDS.area}
        />
        {before.length && after.length && (
          <MeasurementRow
            label={t('compare.length')}
            unit={lengths.before.unit}
            before={lengths.before.value}
            after={lengths.after.value}
            threshold={THRESHOLDS.length}
          />
        )}
      </div>
      <p className="hint">
        {bothCalibrated ? t('compare.mmHint') : t('compare.pxHint')}
      </p>
    </>
  );
}

// Un rând: valoarea înainte, valoarea după și verdictul
function MeasurementRow({ label, unit, before, after, threshold }) {
  const t = useT();
  const { change, significant } = compareMeasurement(before, after, threshold);
  const format = value => formatMeasurement(value, unit);

  let verdict = null;
  if (significant === true || significant === null) {
    verdict = <strong>{formatChange(change)}</strong>;
  } else {
    verdict = <span>{t('chart.withinVariation')}</span>;
  }

  return (
    <>
      <div className="detail-row">
        <span className="muted">{t('compare.rowBefore', { label })}</span>
        <span>{format(before)}</span>
      </div>
      <div className="detail-row">
        <span className="muted">{t('compare.rowAfter', { label })}</span>
        <span>{format(after)}</span>
      </div>
      <div className="detail-row">
        <span className="muted">{t('compare.difference')}</span>
        {verdict}
      </div>
    </>
  );
}
