// HomePage.jsx
// Ecranul Acasă: ultima poză, îngrijirile în curs, pe scurt despre aplicație
// și, la final, plăcile către celelalte secțiuni.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllCare, getAllPhotos } from '../services/storage.js';
import { countText, daysBetween, formatDay, toDateInputValue } from '../services/format.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { useT } from '../i18n/LanguageContext.js';

export default function HomePage() {
  const [data, setData] = useState(null); // null cât timp se încarcă datele

  // Citește pozele și îngrijirile deodată, la deschiderea ecranului
  useEffect(() => {
    Promise.all([getAllPhotos(), getAllCare()]).then(([photos, care]) =>
      setData({ photos, care })
    );
  }, []);

  if (!data) return null;
  const { photos, care } = data;
  const now = new Date();

  return (
    <section>
      {photos.length > 0 && <LatestPhoto photos={photos} />}
      <OngoingCare care={care} now={now} />
      <About />
      <Explore photoCount={photos.length} />
    </section>
  );
}

// ---------- Ultima poză ----------

function LatestPhoto({ photos }) {
  const t = useT();
  const latest = photos[0];
  const imageUrl = useObjectUrl(latest.blob);
  const ago = daysBetween(latest.createdAt, new Date().toISOString());

  return (
    <Link to={`/poza/${latest.id}`} className="latest-card">
      {/* Doar poza: conturul și suprafața se văd pe pagina pozei */}
      {imageUrl && <img className="latest-thumb" src={imageUrl} alt={t('home.latestAlt')} />}
      <div className="latest-info">
        <span className="latest-label">{t('home.latest')}</span>
        <strong>{formatDay(latest.createdAt)}</strong>
        <span className="muted">{ago === 0 ? t('home.today') : ago === 1 ? t('home.yesterday') : t('home.ago', { time: countText(ago, t('unit.day.one'), t('unit.day.many')) })}</span>

        {/* Dacă poza nu are încă contur, cardul te îndeamnă să-l desenezi */}
        {!latest.area && <span className="latest-todo">{t('home.drawContour')}</span>}
      </div>
    </Link>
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
