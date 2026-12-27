// EvolutionPage.jsx
// Ecranul de evoluție: ziua de monitorizare, graficul suprafeței sau lungimii în timp, lista
// măsurătorilor și exportul CSV. Graficul apare după ce cel puțin două poze au contur desenat.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllCare, getAllPhotos, getAllSymptoms } from '../services/storage.js';
import { photosToCsv } from '../services/csv.js';
import { downloadFile } from '../services/download.js';
import { countText, formatShortDay, toDateInputValue } from '../services/format.js';
import { summarize } from '../services/history.js';
import { THRESHOLDS } from '../services/thresholds.js';
import { allCalibrated } from '../services/calibration.js';
import { METRICS, measurementRows } from '../services/chart.js';
import EvolutionChart from '../components/EvolutionChart.jsx';
import { getLocale } from '../i18n/store.js';
import { useT } from '../i18n/LanguageContext.js';

export default function EvolutionPage() {
  const t = useT();
  const [photos, setPhotos] = useState([]);
  const [metric, setMetric] = useState('area'); // „area” = suprafața, „length” = lungimea
  const [counts, setCounts] = useState({ photos: 0, measured: 0, care: 0, symptoms: 0 });

  useEffect(() => {
    Promise.all([getAllPhotos(), getAllCare(), getAllSymptoms()]).then(([photos, care, symptoms]) => {
      setPhotos(photos);
      setCounts({
        photos: photos.length,
        measured: photos.filter(photo => photo.area).length,
        care: care.length,
        symptoms: symptoms.length
      });
    });
  }, []);

  // Descarcă măsurătorile tuturor pozelor într-un fișier CSV
  function handleExportCsv() {
    downloadFile(photosToCsv(photos), `scar-monitor-masuratori-${toDateInputValue(new Date())}.csv`);
  }

  const summary = summarize(photos);
  const inMm = allCalibrated(photos);
  const rows = measurementRows(photos, THRESHOLDS, inMm);

  return (
    <section>
      {/* De câte zile monitorizezi cicatricea, numărate de la prima poză */}
      {summary && (
        <div className="evolution-intro">
          <h2 className="page-title">{t('evolution.day', { days: summary.days })}</h2>
          <p className="muted">
            {(() => {
              const count = countText(summary.count, t('unit.photo.one'), t('unit.photo.many'));
              if (summary.sinceLast === 0) return t('evolution.summaryToday', { count });
              if (summary.sinceLast === 1) return t('evolution.summaryYesterday', { count });
              return t('evolution.summaryAgo', { count, time: countText(summary.sinceLast, t('unit.day.one'), t('unit.day.many')) });
            })()}
          </p>
        </div>
      )}

      {rows.length < 2 ? (
        <div className="empty-state">
          <svg className="empty-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 19V5 M4 19h16 M7 15l4-5 3 3 5-6" />
          </svg>
          <p className="empty-title">{t('evolution.emptyTitle')}</p>
          <p className="muted">{t('evolution.emptyText')}</p>
        </div>
      ) : (
        <>
          <div className="segmented" style={{ marginTop: 14 }}>
            {Object.keys(METRICS).map(key => (
              <button key={key} className={metric === key ? 'active' : ''} onClick={() => setMetric(key)}>
                {t(`metric.${key}`)}
              </button>
            ))}
          </div>
          <EvolutionChart photos={photos} metric={metric} threshold={THRESHOLDS[metric]} />
          <MeasurementList rows={rows} inMm={inMm} />
        </>
      )}

      <div className="detail-card">
        <div className="detail-row">
          <span className="muted">{t('evolution.countPhotos')}</span>
          <span>{counts.photos}</span>
        </div>
        <div className="detail-row">
          <span className="muted">{t('evolution.countMeasured')}</span>
          <span>{counts.measured}</span>
        </div>
        <div className="detail-row">
          <span className="muted">{t('evolution.countCare')}</span>
          <span>{counts.care}</span>
        </div>
        <div className="detail-row">
          <span className="muted">{t('evolution.countSymptoms')}</span>
          <span>{counts.symptoms}</span>
        </div>
      </div>

      <div className="actions">
        <Link to="/comparatie" className="btn">{t('evolution.compare')}</Link>
        <button className="btn" onClick={handleExportCsv} disabled={counts.photos === 0}>
          {t('evolution.exportCsv')}
        </button>
      </div>
      <p className="hint">{t('evolution.csvHint')}</p>
      <Link to="/raport" className="btn btn-full">{t('report.open')}</Link>
    </section>
  );
}

// Lista măsurătorilor, cele mai noi primele, fiecare comparată cu cea dinainte
function MeasurementList({ rows, inMm }) {
  const t = useT();
  const format = value => (inMm && value < 100
    ? value.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : Math.round(value).toLocaleString(getLocale()));
  return (
    <div className="detail-card">
      {rows.map(row => (
        <div key={row.id} className="detail-row" style={{ flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
            <strong>{formatShortDay(row.date)}</strong>
            <span>{format(row.area)} {inMm ? 'mm²' : 'px²'} · {format(row.length)} {inMm ? 'mm' : 'px'}</span>
          </div>
          <span className="muted" style={{ fontSize: '0.85rem', textAlign: 'left' }}>
            {row.areaChange === null
              ? t('evolution.firstRow')
              : t('evolution.changeRow', { area: row.areaChange, length: row.lengthChange })}
          </span>
        </div>
      ))}
    </div>
  );
}
