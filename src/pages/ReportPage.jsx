// ReportPage.jsx
// Raportul de evoluție pentru medic: o pagină curată, care se printează sau se salvează ca PDF din browser
// (Ctrl+P / „Salvează ca PDF”). Folosește aceleași calcule ca ecranul Evoluție, deci cifrele sunt aceleași.
// Pagina arată ca o foaie albă și în tema întunecată, ca să fie la fel pe ecran și pe hârtie.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllCare, getAllPhotos, getAllSymptoms } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDay, formatShortDay, daysBetween } from '../services/format.js';
import { summarize } from '../services/history.js';
import { THRESHOLDS } from '../services/thresholds.js';
import { allCalibrated } from '../services/calibration.js';
import { measurementRows } from '../services/chart.js';
import EvolutionChart from '../components/EvolutionChart.jsx';
import { getLocale } from '../i18n/store.js';
import { useT } from '../i18n/LanguageContext.js';
import './report.css';

export default function ReportPage() {
  const t = useT();
  const [data, setData] = useState(null); // null cât timp se încarcă
  const [withPhotos, setWithPhotos] = useState(true);

  useEffect(() => {
    Promise.all([getAllPhotos(), getAllCare(), getAllSymptoms()])
      .then(([photos, care, symptoms]) => setData({ photos, care, symptoms }));
  }, []);

  if (!data) return null;
  const { photos, care, symptoms } = data;

  if (photos.length === 0) {
    return (
      <section className="empty-state">
        <p className="empty-title">{t('report.empty')}</p>
      </section>
    );
  }

  const summary = summarize(photos);
  const inMm = allCalibrated(photos);
  const rows = measurementRows(photos, THRESHOLDS, inMm);
  const areaUnit = inMm ? 'mm²' : 'px²';
  const lengthUnit = inMm ? 'mm' : 'px';
  const newest = photos[0];
  const oldest = photos[photos.length - 1];
  const today = new Date().toISOString();

  const formatValue = value => (inMm && value < 100
    ? value.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : Math.round(value).toLocaleString(getLocale()));

  return (
    <section>
      <div className="report-controls">
        <Link to="/evolutie" className="link-back">{t('report.back')}</Link>
        <label className="report-check">
          <input type="checkbox" checked={withPhotos} onChange={event => setWithPhotos(event.target.checked)} />
          {t('report.includePhotos')}
        </label>
        <button type="button" className="btn btn-primary btn-full" onClick={() => window.print()}>
          {t('report.print')}
        </button>
      </div>

      <article className="report">
        <header className="report-head">
          <h1>{t('report.title')}</h1>
          <p>Scar Monitor · {t('report.generated', { date: formatDay(today) })}</p>
        </header>

        <h2>{t('report.summary')}</h2>
        <dl className="report-facts">
          <div><dt>{t('report.period')}</dt><dd>{t('report.periodValue', { from: formatShortDay(oldest.createdAt), to: formatShortDay(newest.createdAt) })}</dd></div>
          <div><dt>{t('report.days')}</dt><dd>{summary.days}</dd></div>
          <div><dt>{t('evolution.countPhotos')}</dt><dd>{summary.count}</dd></div>
          <div><dt>{t('evolution.countMeasured')}</dt><dd>{summary.measured}</dd></div>
          <div><dt>{t('report.unit')}</dt><dd>{inMm ? t('report.unitMm') : t('report.unitPx')}</dd></div>
        </dl>

        {withPhotos && (
          <>
            <h2>{t('report.photos')}</h2>
            <div className="report-photos">
              <ReportPhoto photo={oldest} label={t('report.first')} />
              {photos.length > 1 && <ReportPhoto photo={newest} label={t('report.last')} />}
            </div>
          </>
        )}

        <h2>{t('report.charts')}</h2>
        {rows.length < 2 ? (
          <p className="report-muted">{t('report.chartsNeedTwo')}</p>
        ) : (
          <div className="report-charts">
            <EvolutionChart photos={photos} metric="area" threshold={THRESHOLDS.area} />
            <EvolutionChart photos={photos} metric="length" threshold={THRESHOLDS.length} />
          </div>
        )}

        <h2>{t('report.table')}</h2>
        {rows.length === 0 ? (
          <p className="report-muted">{t('report.noMeasurements')}</p>
        ) : (
          <table className="report-table">
            <thead>
              <tr>
                <th>{t('detail.date')}</th>
                <th>{t('detail.area')} ({areaUnit})</th>
                <th>{t('detail.length')} ({lengthUnit})</th>
                <th>{t('report.change')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <td>{formatShortDay(row.date)}</td>
                  <td>{formatValue(row.area)}</td>
                  <td>{formatValue(row.length)}</td>
                  <td>{row.areaChange === null
                    ? t('chart.reference')
                    : t('report.changeCell', { area: row.areaChange, length: row.lengthChange })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h2>{t('report.care')}</h2>
        {care.length === 0 ? (
          <p className="report-muted">{t('report.noCare')}</p>
        ) : (
          <ul className="report-list">
            {care.map(item => (
              <li key={item.id}>
                <strong>{item.name}</strong>
                {' · '}
                {item.endDate
                  ? t('journal.careRange', { start: formatDay(item.startDate), end: formatDay(item.endDate) })
                  : t('journal.careOngoing', { start: formatDay(item.startDate), day: daysBetween(item.startDate, today) + 1 })}
                {item.notes ? <span className="report-notes"> — {item.notes}</span> : null}
              </li>
            ))}
          </ul>
        )}

        <h2>{t('report.symptoms')}</h2>
        {symptoms.length === 0 ? (
          <p className="report-muted">{t('report.noSymptoms')}</p>
        ) : (
          <table className="report-table">
            <thead>
              <tr>
                <th>{t('detail.date')}</th>
                <th>{t('journal.symptomItchShort')}</th>
                <th>{t('journal.symptomPainShort')}</th>
                <th>{t('journal.symptomTightnessShort')}</th>
                <th>{t('report.notes')}</th>
              </tr>
            </thead>
            <tbody>
              {symptoms.map(item => (
                <tr key={item.id}>
                  <td>{formatShortDay(item.date)}</td>
                  <td>{item.itch}</td>
                  <td>{item.pain}</td>
                  <td>{item.tightness}</td>
                  <td>{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="report-disclaimer">{t('report.disclaimer')}</p>
      </article>
    </section>
  );
}

// O poză din raport, cu conturul desenat peste ea (dacă are) și data dedesubt
function ReportPhoto({ photo, label }) {
  const t = useT();
  const url = useObjectUrl(photo.blob);
  return (
    <figure className="report-photo">
      <div className="contour-wrapper">
        {url && <img src={url} alt={t('photo.alt')} />}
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
      <figcaption>{label} · {formatDay(photo.createdAt)}</figcaption>
    </figure>
  );
}
