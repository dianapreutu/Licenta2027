// CalibrationPage.jsx
// Calibrarea cu monedă: utilizatorul marchează pe poză două puncte pe marginile opuse ale unei monede
// (capetele unui diametru), iar aplicația află câți milimetri înseamnă un pixel.
// De aici înainte, măsurătorile pozei pot fi afișate în mm și mm² (vezi services/calibration.js).

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPhoto, updatePhoto } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import {
  COIN_PRESETS, distance, mmPerPixel, parseDiameter, MIN_DIAMETER_MM, MAX_DIAMETER_MM
} from '../services/calibration.js';
import './calibration.css';

const CUSTOM = 'custom'; // diametru introdus manual (de ex. o monedă românească, măsurată cu șublerul)

export default function CalibrationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(undefined);
  const imageUrl = useObjectUrl(photo?.blob);

  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  const activeIndex = useRef(null); // punctul tras acum cu degetul (0 sau 1)

  const [points, setPoints] = useState([]);      // cele două capete ale diametrului, în pixelii pozei originale
  const [coin, setCoin] = useState(COIN_PRESETS[0].id);
  const [customText, setCustomText] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getPhoto(Number(id)).then(found => {
      setPhoto(found ?? null);
      // o calibrare existentă poate fi refăcută: pornim de la punctele salvate
      if (found?.calibration) {
        setPoints([found.calibration.p1, found.calibration.p2]);
        const preset = COIN_PRESETS.find(c => c.diameterMm === found.calibration.diameterMm);
        if (preset) {
          setCoin(preset.id);
        } else {
          setCoin(CUSTOM);
          setCustomText(String(found.calibration.diameterMm).replace('.', ','));
        }
      }
    });
  }, [id]);

  useEffect(() => {
    draw(canvasRef.current, imageRef.current, points);
  }, [points]);

  useEffect(() => {
    const redraw = () => draw(canvasRef.current, imageRef.current, points);
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [points]);

  // Poziția degetului pe ecran → coordonate în poza originală
  function toImagePoint(event) {
    const image = imageRef.current;
    const box = image.getBoundingClientRect();
    const scale = image.naturalWidth / box.width;
    return {
      x: Math.round((event.clientX - box.left) * scale),
      y: Math.round((event.clientY - box.top) * scale)
    };
  }

  // Atingere: dacă nu sunt două puncte, se adaugă unul; altfel se mută cel mai apropiat de deget.
  // Punctul se poate trage cu degetul, ca să nimerești exact marginea monedei.
  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setMessage('');
    const point = toImagePoint(event);
    if (points.length < 2) {
      activeIndex.current = points.length;
      setPoints([...points, point]);
    } else {
      activeIndex.current = distance(point, points[0]) <= distance(point, points[1]) ? 0 : 1;
      setPoints(points.map((p, i) => (i === activeIndex.current ? point : p)));
    }
  }

  function handlePointerMove(event) {
    if (activeIndex.current === null) return;
    const point = toImagePoint(event);
    setPoints(previous => previous.map((p, i) => (i === activeIndex.current ? point : p)));
  }

  function handlePointerUp() {
    activeIndex.current = null;
  }

  const diameterMm = coin === CUSTOM
    ? parseDiameter(customText)
    : COIN_PRESETS.find(c => c.id === coin).diameterMm;
  const scale = points.length === 2 ? mmPerPixel(points[0], points[1], diameterMm) : null;

  async function handleSave() {
    if (!scale) {
      setMessage('Marchează două puncte pe marginile opuse ale monedei și alege diametrul ei.');
      return;
    }
    await updatePhoto(photo.id, {
      mmPerPx: scale,
      calibration: { p1: points[0], p2: points[1], diameterMm, calibratedAt: new Date().toISOString() }
    });
    navigate(`/poza/${photo.id}`);
  }

  // Elimină calibrarea: poza rămâne cu măsurători în pixeli
  async function handleRemove() {
    await updatePhoto(photo.id, { mmPerPx: null, calibration: null });
    navigate(`/poza/${photo.id}`);
  }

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
      <button className="link-back" onClick={() => navigate(`/poza/${photo.id}`)}>‹ Înapoi la poză</button>

      <p className="hint contour-hint">
        Atinge două puncte pe marginile opuse ale monedei, ca să marchezi un diametru al ei.
        Poți trage punctele cu degetul ca să nimerești exact marginea.
      </p>

      <div className="contour-wrapper">
        {imageUrl && (
          <img
            ref={imageRef}
            src={imageUrl}
            alt="Poza cu moneda de referință"
            onLoad={() => draw(canvasRef.current, imageRef.current, points)}
            draggable={false}
          />
        )}
        <canvas
          ref={canvasRef}
          className="contour-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      <div className="field-row calibration-fields">
        <label className="field">
          Moneda
          <select value={coin} onChange={event => setCoin(event.target.value)}>
            {COIN_PRESETS.map(c => (
              <option key={c.id} value={c.id}>{c.label} ({formatMm(c.diameterMm)} mm)</option>
            ))}
            <option value={CUSTOM}>Altă monedă (diametru manual)</option>
          </select>
        </label>
        {coin === CUSTOM && (
          <label className="field">
            Diametru (mm)
            <input
              type="text"
              inputMode="decimal"
              value={customText}
              onChange={event => setCustomText(event.target.value)}
              placeholder="de ex. 24,5"
            />
          </label>
        )}
      </div>
      {coin === CUSTOM && customText && diameterMm === null && (
        <p className="status status-error">
          Introdu un diametru între {MIN_DIAMETER_MM} și {MAX_DIAMETER_MM} mm.
        </p>
      )}

      {scale && (
        <div className="detail-card">
          <div className="detail-row">
            <span className="muted">Scara</span>
            <span>{scale.toLocaleString('ro-RO', { maximumFractionDigits: 4 })} mm / pixel</span>
          </div>
          <div className="detail-row">
            <span className="muted">Diametrul marcat</span>
            <span>{Math.round(distance(points[0], points[1])).toLocaleString('ro-RO')} px</span>
          </div>
        </div>
      )}

      <p className="hint">
        Moneda trebuie să stea pe aceeași suprafață cu cicatricea, iar telefonul să fie paralel cu pielea;
        altfel scara iese greșită.
      </p>

      {message && <p className="status status-error">{message}</p>}

      <div className="actions">
        {photo.calibration ? (
          <button className="btn btn-danger" onClick={handleRemove}>Elimină calibrarea</button>
        ) : (
          <button className="btn" onClick={() => { setPoints([]); setMessage(''); }} disabled={points.length === 0}>
            Șterge punctele
          </button>
        )}
        <button className="btn btn-primary" onClick={handleSave} disabled={!scale}>Salvează</button>
      </div>
    </section>
  );
}

// 23.25 → „23,25”
function formatMm(value) {
  return value.toLocaleString('ro-RO');
}

// Desenează cele două puncte, linia dintre ele și cercul monedei (cu diametrul marcat)
function draw(canvas, image, points) {
  if (!canvas || !image || !image.naturalWidth) return;

  const box = image.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(box.width * ratio);
  canvas.height = Math.round(box.height * ratio);
  canvas.style.width = `${box.width}px`;
  canvas.style.height = `${box.height}px`;

  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (points.length === 0) return;

  const scale = (box.width * ratio) / image.naturalWidth;
  const at = p => ({ x: p.x * scale, y: p.y * scale });

  context.shadowColor = 'rgba(0, 0, 0, 0.55)';
  context.shadowBlur = 4 * ratio;
  context.strokeStyle = '#ffffff';
  context.fillStyle = '#ffffff';
  context.lineWidth = 2 * ratio;

  if (points.length === 2) {
    const a = at(points[0]);
    const b = at(points[1]);
    // cercul care are cele două puncte ca diametru: arată dacă se potrivește cu moneda
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const radius = Math.hypot(b.x - a.x, b.y - a.y) / 2;
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.setLineDash([6 * ratio, 5 * ratio]);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.moveTo(a.x, a.y);
    context.lineTo(b.x, b.y);
    context.stroke();
  }

  for (const point of points) {
    const p = at(point);
    context.beginPath();
    context.arc(p.x, p.y, 6 * ratio, 0, Math.PI * 2);
    context.fill();
  }
}
