// EvolutionChart.jsx
// Graficul evoluției: suprafața sau lungimea pozelor în timp, desenat direct în SVG (fără bibliotecă).
// Cartonașul de sus arată valoarea punctului ales (implicit ultima măsurătoare) și cât s-a schimbat
// față de prima. O bandă în jurul primei valori arată variația normală a măsurătorii (pragul): un
// punct plin, în afara benzii, înseamnă o schimbare mai mare decât variația normală.

import { useEffect, useRef, useState } from 'react';
import { METRICS, buildChart, describePoint, measuredSeries } from '../services/chart.js';
import { allCalibrated } from '../services/calibration.js';
import { formatShortDay } from '../services/format.js';
import { getLocale } from '../i18n/store.js';
import { useT } from '../i18n/LanguageContext.js';
import '../chart.css';

const HEIGHT = 250;
const MARGINS = { left: 48, right: 18, top: 16, bottom: 32 };
const format = value => Math.round(value).toLocaleString(getLocale());
// valoarea mare din cartonaș: în mm, valorile mici păstrează o zecimală
const formatValue = (value, unit) => (unit.startsWith('mm') && value < 100
  ? value.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  : format(value));

export default function EvolutionChart({ photos, metric, threshold }) {
  const t = useT();
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(360);
  const [picked, setPicked] = useState(null); // indexul punctului ales; null = ultimul

  // Desenul folosește lățimea reală a cartonașului, ca textul să rămână la mărimea lui pe orice ecran
  useEffect(() => {
    const element = wrapRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // la schimbarea măsurătorii se revine la ultimul punct
  useEffect(() => setPicked(null), [metric]);

  const inMm = allCalibrated(photos); // în mm doar dacă toate pozele măsurate sunt calibrate
  const series = measuredSeries(photos, metric, inMm);
  const chart = buildChart(series, threshold, { width, height: HEIGHT, ...MARGINS });
  const label = t(`metric.${metric}`);
  const unit = inMm ? (metric === 'area' ? 'mm²' : 'mm') : METRICS[metric].unit;

  if (!chart) {
    return <p className="muted">{t('chart.needTwo')}</p>;
  }

  const { plot, points } = chart;
  const index = picked === null ? points.length - 1 : Math.min(picked, points.length - 1);
  const current = points[index];
  const verdict = describePoint(series, index, threshold);
  const percent = Math.round(threshold * 100);

  const pick = event => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(points[best].x - x)) best = i; });
    setPicked(best);
  };

  // data de la mijloc apare doar dacă încape, fără să se atingă de cele de la capete
  const middle = points.slice(1, -1).find(p => p.x - plot.x0 > 90 && plot.x1 - p.x > 90) || null;

  return (
    <div className="evo-card" ref={wrapRef}>
      <div className="evo-head">
        <div>
          <p className="evo-label">{label} · {formatShortDay(current.date)}</p>
          <p className="evo-value">{formatValue(current.value, unit)}<small>{unit}</small></p>
        </div>
        <span className={`evo-chip${verdict.significant ? ' strong' : ''}`}>
          {verdict.reference ? t('chart.reference') : t('chart.vsFirst', { text: verdict.text })}
        </span>
      </div>

      <svg
        key={metric}
        className="evo-svg"
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={t('chart.aria', { label, from: formatValue(points[0].value, unit), to: formatValue(points[points.length - 1].value, unit), unit })}
        onPointerDown={pick}
        onPointerMove={event => { if (event.buttons || event.pointerType === 'mouse') pick(event); }}
      >
        <defs>
          <linearGradient id="evo-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--color-primary)' }} stopOpacity="0.38" />
            <stop offset="100%" style={{ stopColor: 'var(--color-primary)' }} stopOpacity="0" />
          </linearGradient>
          <filter id="evo-blur" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4" /></filter>
          <clipPath id="evo-clip">
            <rect x={plot.x0} y={plot.y0} width={plot.x1 - plot.x0} height={plot.y1 - plot.y0} />
          </clipPath>
        </defs>

        {/* liniile de ajutor și valorile de pe axa verticală */}
        {chart.ticks.map(tick => (
          <g key={tick.value}>
            <line x1={plot.x0} x2={plot.x1} y1={tick.y} y2={tick.y} style={{ stroke: 'var(--color-border)' }} strokeDasharray="2 5" />
            <text x={plot.x0 - 10} y={tick.y + 4} textAnchor="end" fontSize="11" style={{ fill: 'var(--color-muted)' }}>
              {format(tick.value)}
            </text>
          </g>
        ))}

        {/* banda variației normale, în jurul primei valori */}
        {chart.band && (
          <g clipPath="url(#evo-clip)">
            <rect
              x={plot.x0} width={plot.x1 - plot.x0}
              y={chart.band.yTop} height={Math.max(0, chart.band.yBottom - chart.band.yTop)}
              style={{ fill: 'var(--color-primary)' }} opacity="0.1"
            />
            <line x1={plot.x0} x2={plot.x1} y1={chart.band.yTop} y2={chart.band.yTop} style={{ stroke: 'var(--color-primary)' }} opacity="0.35" />
            <line x1={plot.x0} x2={plot.x1} y1={chart.band.yBottom} y2={chart.band.yBottom} style={{ stroke: 'var(--color-primary)' }} opacity="0.35" />
          </g>
        )}
        {chart.band && (
          <line
            x1={plot.x0} x2={plot.x1} y1={chart.baselineY} y2={chart.baselineY}
            style={{ stroke: 'var(--color-primary-dark)' }} strokeDasharray="5 5" opacity="0.5"
          />
        )}

        {/* umbra de sub linie și linia evoluției */}
        <path className="evo-area" d={chart.areaPath} fill="url(#evo-fill)" />
        <path className="evo-line evo-glow" d={chart.path} pathLength="1" fill="none" aria-hidden="true" style={{ stroke: 'var(--color-primary)' }} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" opacity="0.3" filter="url(#evo-blur)" />
        <path
          className="evo-line" d={chart.path} pathLength="1" fill="none"
          style={{ stroke: 'var(--color-primary)' }} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
        />

        {/* firul punctului ales */}
        <line x1={current.x} x2={current.x} y1={plot.y0} y2={plot.y1} style={{ stroke: 'var(--color-primary)' }} strokeDasharray="3 4" opacity="0.5" />

        {/* punctele: pline = peste prag; punctul ales are un halou */}
        {points.map((p, i) => {
          const outside = p.inBand === false;
          const active = i === index;
          return (
            <g key={p.id}>
              {active && <circle cx={p.x} cy={p.y} r="13" style={{ fill: 'var(--color-primary)' }} opacity="0.18" />}
              <circle
                className="evo-dot" cx={p.x} cy={p.y} r={active ? 6.5 : 4.5}
                style={{
                  fill: outside ? 'var(--color-primary-dark)' : 'var(--color-surface)',
                  stroke: outside ? 'var(--color-primary-dark)' : 'var(--color-primary)',
                  animationDelay: `${0.5 + i * 0.07}s`
                }}
                strokeWidth="2.5"
              />
            </g>
          );
        })}

        {/* datele de pe axa orizontală */}
        <text x={plot.x0} y={HEIGHT - 8} fontSize="11" style={{ fill: 'var(--color-muted)' }}>{formatShortDay(points[0].date)}</text>
        {middle && (
          <text x={middle.x} y={HEIGHT - 8} textAnchor="middle" fontSize="11" style={{ fill: 'var(--color-muted)' }}>{formatShortDay(middle.date)}</text>
        )}
        <text x={plot.x1} y={HEIGHT - 8} textAnchor="end" fontSize="11" style={{ fill: 'var(--color-muted)' }}>{formatShortDay(points[points.length - 1].date)}</text>
      </svg>

      <div className="evo-legend">
        {chart.band && <span><i className="evo-key" /> {t('chart.legendBand', { percent })}</span>}
        <span><i className="evo-key-dot" /> {t('chart.legendDot')}</span>
      </div>
      <p className="hint" style={{ marginBottom: 4 }}>{t('chart.touchHint')}</p>
    </div>
  );
}
