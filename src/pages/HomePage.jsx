// HomePage.jsx
// Ecranul Acasă: cardul de progres (sau ultima poză), acțiunile rapide, plăcile către celelalte secțiuni,
// îngrijirile în curs și, pe scurt, despre aplicație.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllCare, getAllPhotos } from '../services/storage.js';
import { countText, daysBetween, formatDay, formatShortDay, toDateInputValue } from '../services/format.js';
import { formatChange } from '../services/thresholds.js';
import { summarizeProgress, sparkline } from '../services/progress.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { backupReminder, lastBackupAt } from '../services/backupReminder.js';
import { useT } from '../i18n/LanguageContext.js';
import { getLocale } from '../i18n/store.js';

export default function HomePage() {
  const [data, setData] = useState(null); // null cât timp se încarcă datele

  useEffect(() => {
    Promise.all([getAllPhotos(), getAllCare()]).then(([photos, care]) =>
      setData({ photos, care })
    );
  }, []);

  if (!data) return null;
  const { photos, care } = data;
  const now = new Date();
  const summary = summarizeProgress(photos);
  const today = toDateInputValue(now);
  const ongoingCount = care.filter(item => !item.endDate || item.endDate >= today).length;

  return (
    <section>
      <Greeting summary={summary} now={now} />
      {summary ? <ProgressCard summary={summary} now={now} /> : <EmptyCard />}
      <QuickActions latest={summary?.latest} />
      {summary && <Stats summary={summary} ongoingCount={ongoingCount} />}
      <BackupReminder reminder={backupReminder(photos, lastBackupAt(), now)} />
      <Explore photoCount={photos.length} />
      <OngoingCare care={care} now={now} />
      <About />
    </section>
  );
}

// ---------- Salut și titlu ----------
function Greeting({ summary, now }) {
  const t = useT();
  const title = summary
    ? t('home.dayOf', { day: daysBetween(summary.first.createdAt, now.toISOString()) + 1 })
    : t('home.empty.title');
  return (
    <div className="home-greeting">
      <h2>{title}</h2>
    </div>
  );
}

// ---------- Cardul de progres ----------
// Valoarea curentă a suprafeței, schimbarea față de prima măsurătoare și linia graficului.
// Dacă ultima poză nu are contur, cardul arată doar poza și îndeamnă la desenarea conturului.
const SPARK_BOX = { width: 310, height: 84, top: 10, bottom: 10, left: 6, right: 8 };

function formatValue(value, unit) {
  const digits = unit.startsWith('mm') && value < 100 ? 1 : 0;
  return value.toLocaleString(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function ProgressCard({ summary, now }) {
  const t = useT();
  const { latest, current, series, change, unit, inMm, first } = summary;
  const imageUrl = useObjectUrl(latest.blob);
  const ago = daysBetween(latest.createdAt, now.toISOString());
  const spark = sparkline(series, SPARK_BOX);

  const agoText = ago === 0
    ? t('home.today')
    : ago === 1
      ? t('home.yesterday')
      : t('home.ago', { time: countText(ago, t('unit.day.one'), t('unit.day.many')) });

  let chip;
  if (!current) chip = t('home.drawContour');
  else if (change === null) chip = t('home.hero.reference');
  else chip = t('home.hero.change', { change: formatChange(change) });

  return (
    <Link to={`/poza/${latest.id}`} className="hero-card">
      <div className="hero-top">
        <div className="hero-main">
          <span className="hero-label">
            {current ? t('home.hero.area', { date: formatShortDay(latest.createdAt) }) : t('home.latest')}
          </span>
          <span className="hero-value">
            {current ? <>{formatValue(current.value, unit)}<small>{unit}</small></> : agoText}
          </span>
          <span className="hero-chip">{chip}</span>
        </div>
        {imageUrl && <img className="hero-thumb" src={imageUrl} alt={t('home.latestAlt')} />}
      </div>

      {spark && (
        <>
          <svg className="hero-spark" viewBox={`0 0 ${SPARK_BOX.width} ${SPARK_BOX.height}`} aria-hidden="true">
            <defs>
              <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={spark.area} fill="url(#hero-fill)" />
            <path className="hero-glow-line" d={spark.line} />
            <path className="hero-line" d={spark.line} />
            {spark.points.slice(0, -1).map((point, index) => (
              <circle key={index} className="hero-dot" cx={point.x} cy={point.y} r="3.6" />
            ))}
            <circle className="hero-last-halo" cx={spark.points[spark.points.length - 1].x} cy={spark.points[spark.points.length - 1].y} r="8" />
            <circle className="hero-last" cx={spark.points[spark.points.length - 1].x} cy={spark.points[spark.points.length - 1].y} r="4.5" />
          </svg>
          <div className="hero-foot">
            <span>{formatShortDay(series[0].date)}</span>
            <span>{inMm ? t('home.hero.inMm') : t('home.hero.inPx')}</span>
          </div>
        </>
      )}
    </Link>
  );
}

// Fără nicio poză: un card prietenos, cu aceeași acțiune ca butonul de mai jos
function EmptyCard() {
  const t = useT();
  return (
    <div className="hero-card hero-empty">
      <p>{t('home.empty.text')}</p>
    </div>
  );
}

// ---------- Acțiuni rapide ----------
function QuickActions({ latest }) {
  const t = useT();
  return (
    <div className="home-actions">
      <Link to="/camera" className="btn btn-primary home-photo-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h3l2-2h6l2 2h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" />
        </svg>
        {t('home.takePhoto')}
      </Link>
      {latest && (
        <Link to={`/poza/${latest.id}/contur`} className="btn home-icon-btn" aria-label={t('home.drawContourAction')} title={t('home.drawContourAction')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20l4-1L19 8l-3-3L5 16z M14 7l3 3" />
          </svg>
        </Link>
      )}
    </div>
  );
}

// ---------- Cifre pe scurt ----------
function Stats({ summary, ongoingCount }) {
  const t = useT();
  const word = (count, key) => t(`home.stat.${key}.${count === 1 ? 'one' : 'many'}`);
  const items = [
    { value: summary.photoCount, label: word(summary.photoCount, 'photo') },
    { value: summary.measuredCount, label: t('home.stat.contour') },
    { value: ongoingCount, label: word(ongoingCount, 'care') }
  ];
  return (
    <ul className="home-stats">
      {items.map(item => (
        <li key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

// ---------- Îngrijiri în curs ----------

function OngoingCare({ care, now }) {
  const t = useT();
  const today = toDateInputValue(now);
  // În curs = fără dată de sfârșit, sau cu sfârșitul azi ori mai târziu
  const ongoing = care.filter(item => !item.endDate || item.endDate >= today);

  // Secțiunea apare doar când există îngrijiri în curs
  if (ongoing.length === 0) return null;

  return (
    <>
      <h3 className="home-section">{t('home.ongoingCare')}</h3>
      <ul className="entry-list home-care">
        {ongoing.map(item => (
          <li key={item.id} className="entry">
            <div>
              <div className="entry-title">{item.name}</div>
              <div className="muted">
                {t('home.careSince', { date: formatDay(item.startDate), day: daysBetween(item.startDate, today) + 1 })}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

// ---------- Despre aplicație ----------

const STEPS = [
  {
    id: 'step1',
    icon: <path d="M4 7h3l2-2h6l2 2h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" />
  },
  {
    id: 'step2',
    icon: <path d="M4 20l4-1L19 8l-3-3L5 16z M14 7l3 3" />
  },
  {
    id: 'step3',
    icon: <path d="M4 19V5 M4 19h16 M7 15l4-5 3 3 5-6" />
  }
];

function About() {
  const t = useT();
  return (
    <>
      <h3 className="home-section">{t('home.about')}</h3>
      <div className="about-card">
        <ol className="about-steps">
          {STEPS.map((step, index) => (
            <li key={step.id}>
              <span className="about-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">{step.icon}</svg>
                <span className="about-number">{index + 1}</span>
              </span>
              <div>
                <strong>{t(`home.${step.id}.title`)}</strong>
                <span>{t(`home.${step.id}.text`)}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="about-footer">
          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>
            {t('home.privacy')}
          </p>
          <p className="about-note">{t('home.disclaimer')}</p>
        </div>
      </div>
    </>
  );
}

// ---------- Reamintire de backup ----------
function BackupReminder({ reminder }) {
  const t = useT();
  if (!reminder) return null;
  const text = reminder.reason === 'photos'
    ? t('backupReminder.photos', { photos: countText(reminder.photos, t('unit.photo.one'), t('unit.photo.many')) })
    : t('backupReminder.days', { days: countText(reminder.days, t('unit.day.one'), t('unit.day.many')) });
  return (
    <div className="backup-reminder">
      <strong>{t('backupReminder.title')}</strong>
      <p>{text}</p>
      <Link to="/backup" className="backup-reminder-link">{t('backupReminder.action')} ›</Link>
    </div>
  );
}

// ---------- Plăcile către celelalte secțiuni ----------

function Explore({ photoCount }) {
  const t = useT();
  const tiles = [
    {
      to: '/istoric', title: t('home.tile.photos'), detail: countText(photoCount, t('unit.photo.one'), t('unit.photo.many')),
      icon: <path d="M4 5h16v14H4z M4 15l4-4 4 4 3-3 5 5" />
    },
    {
      to: '/comparatie', title: t('home.tile.compare'), detail: t('home.tile.compareDetail'),
      icon: <path d="M4 5h16v14H4z M12 3v18 M9 12l-2 0 M15 12l2 0" />
    },
    {
      to: '/evolutie', title: t('home.tile.evolution'), detail: t('home.tile.evolutionDetail'),
      icon: <path d="M4 19V5 M4 19h16 M7 15l4-5 3 3 5-6" />
    },
    {
      to: '/jurnal', title: t('home.tile.journal'), detail: t('home.tile.journalDetail'),
      icon: <path d="M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4" />
    }
  ];

  return (
    <>
      <h3 className="home-section">{t('home.explore')}</h3>
      <ul className="tile-grid">
        {tiles.map(tile => (
          <li key={tile.to}>
            <Link to={tile.to} className="tile">
              <svg viewBox="0 0 24 24" aria-hidden="true">{tile.icon}</svg>
              <strong>{tile.title}</strong>
              <span>{tile.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
