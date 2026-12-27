// CameraPage.jsx
// Ecranul pentru o poză nouă, în doi pași:
// 1. camera live, cu poza anterioară suprapusă semitransparent pentru aliniere;
// 2. previzualizarea pozei făcute, cu „Salvează” sau „Refă poza”.

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { startCamera, stopCamera, capturePhoto } from '../services/camera.js';
import { getAllPhotos, savePhoto } from '../services/storage.js';
import { useObjectUrl } from '../services/useObjectUrl.js';
import { toDateTimeInputValue } from '../services/format.js';
import { measureBlob, issueMessage } from '../services/quality.js';
import { useT } from '../i18n/LanguageContext.js';

export default function CameraPage() {
  const t = useT();
  const videoRef = useRef(null);          // elementul <video> cu imaginea live
  const [lastPhoto, setLastPhoto] = useState(null);  // ultima poză salvată
  const location = useLocation();
  // Poza făcută acum, nesalvată. Dacă am venit cu o poză aleasă din galerie,
  // pornim direct cu ea, la previzualizare.
  const fromGallery = Boolean(location.state?.file);
  const [captured, setCaptured] = useState(location.state?.file ?? null);
  // Data pozei, afișată în previzualizare și modificabilă de utilizator.
  // Pentru o poză din galerie pornim de la data fișierului, nu de la data de azi.
  const [takenAt, setTakenAt] = useState(() =>
    toDateTimeInputValue(fromGallery ? new Date(location.state.file.lastModified) : new Date())
  );
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Rezultatul verificării calității pozei din previzualizare: null = încă se verifică / nu se poate verifica
  const [quality, setQuality] = useState(null);

  const overlayUrl = useObjectUrl(lastPhoto?.blob);
  const previewUrl = useObjectUrl(captured);

  // Citește ultima poză, ca s-o afișăm peste cameră
  useEffect(() => {
    getAllPhotos().then(photos => setLastPhoto(photos[0] ?? null));
  }, []);

  // De fiecare dată când apare o poză în previzualizare, îi verificăm luminozitatea și claritatea
  useEffect(() => {
    setQuality(null);
    if (!captured) return;
    let cancelled = false;
    measureBlob(captured).then(result => { if (!cancelled) setQuality(result); });
    return () => { cancelled = true; };
  }, [captured]);

  // Pornește camera cât timp suntem în pasul 1 și o oprește când ieșim din el
  useEffect(() => {
    if (captured) return;

    let stream = null;
    let closed = false; // devine true când ieșim din ecran

    // Pornește camera; dacă e ocupată pentru moment, mai încearcă de câteva ori
    async function open(attemptsLeft) {
      try {
        const newStream = await startCamera(videoRef.current);
        if (closed) stopCamera(newStream); // am ieșit între timp din ecran
        else stream = newStream;
      } catch (err) {
        if (closed) return;
        // Pe o adresă nesigură camera nu va porni oricât am încerca
        if (err.name === 'InsecureContext') {
          setError(t('camera.insecure'));
          return;
        }
        if (attemptsLeft > 0) {
          setTimeout(() => open(attemptsLeft - 1), 500);
        } else {
          setError(t('camera.failed', { error: err.name }));
        }
      }
    }

    setError('');
    open(3);

    return () => {
      closed = true;
      stopCamera(stream);
    };
  }, [captured]);

  async function handleCapture() {
    const blob = await capturePhoto(videoRef.current);
    setTakenAt(toDateTimeInputValue(new Date())); // poza făcută acum are data de acum
    setCaptured(blob);
  }

  async function handleSave() {
    await savePhoto(captured, {
      takenAt: new Date(takenAt).toISOString(),
      source: fromGallery ? 'galerie' : 'camera',
      quality
    });
    navigate('/istoric');
  }

  // ---------- Pasul 2: previzualizare ----------
  if (captured) {
    return (
      <section>
        {previewUrl && <img className="preview-image" src={previewUrl} alt={t('camera.previewAlt')} />}

        <label className="field">
          {t('camera.date')}
          <input
            type="datetime-local"
            value={takenAt}
            max={toDateTimeInputValue(new Date())}
            onChange={event => setTakenAt(event.target.value)}
          />
        </label>

        {quality && quality.issues.length > 0 && (
          <div className="status status-error" role="alert">
            {quality.issues.map(issue => <p key={issue} style={{ margin: 0 }}>{issueMessage(issue)}</p>)}
            <p style={{ margin: '6px 0 0' }}>
              {fromGallery ? t('camera.saveAnyway') : t('camera.retakeAdvice')}
            </p>
          </div>
        )}

        {fromGallery && (
          <p className="hint">{t('camera.galleryHint')}</p>
        )}

        <div className="actions">
          {fromGallery ? (
            <button className="btn" onClick={() => navigate('/istoric')}>{t('common.cancel')}</button>
          ) : (
            <button className="btn" onClick={() => setCaptured(null)}>{t('camera.retake')}</button>
          )}
          <button className="btn btn-primary" onClick={handleSave}>{t('common.save')}</button>
        </div>
      </section>
    );
  }

  // ---------- Pasul 1: camera ----------
  return (
    <section>
      <div className="camera-wrapper">
        <video ref={videoRef} autoPlay playsInline muted />
        {overlayUrl && <img className="camera-overlay" src={overlayUrl} alt="" />}
      </div>

      {error ? (
        <p className="error">{error}</p>
      ) : (
        <ul className="tips">
          <li>{t('camera.tip1')}</li>
          <li>{t('camera.tip2')}</li>
          <li>{t('camera.tip3')}</li>
          {overlayUrl && <li>{t('camera.tip4')}</li>}
        </ul>
      )}

      <div className="actions">
        <button className="btn" onClick={() => navigate('/istoric')}>{t('common.back')}</button>
        <button className="btn btn-primary" onClick={handleCapture} disabled={Boolean(error)}>
          {t('camera.capture')}
        </button>
      </div>
    </section>
  );
}
