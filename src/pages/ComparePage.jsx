// ComparePage.jsx
// Comparația înainte/după: două poze suprapuse, cu o bară care se trage cu degetul.
// În stânga barei se vede poza „înainte”, în dreapta poza „după”.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllPhotos } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { formatDay, formatShortDay } from '../services/format.js';

export default function ComparePage() {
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
        <p className="empty-title">Ai nevoie de cel puțin două poze</p>
        <p className="muted">Comparația apare după ce salvezi a doua poză a cicatricii.</p>
        <Link to="/camera" className="btn btn-primary">Fă o poză</Link>
      </section>
    );
  }

  const before = photos.find(photo => photo.id === beforeId);
  const after = photos.find(photo => photo.id === afterId);

  return (
    <section>
      <h2 className="page-title">Înainte și după</h2>

      <div className="field-row">
        <PhotoSelect label="Înainte" photos={photos} value={beforeId} onChange={setBeforeId} />
        <PhotoSelect label="După" photos={photos} value={afterId} onChange={setAfterId} />
      </div>

      <CompareSlider before={before} after={after} position={position} onChange={setPosition} />
      <p className="hint">Trage bara spre stânga sau spre dreapta.</p>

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
  const beforeUrl = useObjectUrl(before.blob);
  const afterUrl = useObjectUrl(after.blob);

  return (
    <div className="compare">
      {afterUrl && <img className="compare-after" src={afterUrl} alt={`După: ${formatDay(after.createdAt)}`} />}
      {beforeUrl && (
        <img
          className="compare-before"
          src={beforeUrl}
          alt={`Înainte: ${formatDay(before.createdAt)}`}
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />
      )}
      <span className="compare-label compare-label-left">Înainte</span>
      <span className="compare-label compare-label-right">După</span>
      <span className="compare-line" style={{ left: `${position}%` }} aria-hidden="true" />
      {/* Un slider obișnuit, invizibil, întins peste toată poza: îl tragi oriunde pe poză */}
      <input
        className="compare-range"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={e => onChange(Number(e.target.value))}
        aria-label="Poziția barei de comparație"
      />
    </div>
  );
}

// Diferența de suprafață dintre cele două poze, dacă amândouă au contur
function AreaDifference({ before, after }) {
  if (!before.area || !after.area) {
    return <p className="muted">Desenează conturul pe ambele poze ca să vezi și diferența de suprafață.</p>;
  }
  const percent = Math.round(((after.area - before.area) / before.area) * 100);

  return (
    <div className="detail-card">
      <div className="detail-row">
        <span className="muted">Suprafața înainte</span>
        <span>{Math.round(before.area).toLocaleString('ro-RO')} px²</span>
      </div>
      <div className="detail-row">
        <span className="muted">Suprafața după</span>
        <span>{Math.round(after.area).toLocaleString('ro-RO')} px²</span>
      </div>
      <div className="detail-row">
        <span className="muted">Diferența</span>
        <strong>{percent > 0 ? '+' : ''}{percent}%</strong>
      </div>
    </div>
  );
}
