// ConfirmDialog.jsx
// Fereastra de confirmare a aplicației (în locul celei a browserului, window.confirm),
// în stilul aplicației: card alb peste un fundal întunecat, cu „Renunță” și butonul acțiunii.
//
// Se folosește prin hook-ul useConfirm:
//   const [confirmDialog, confirm] = useConfirm();
//   if (await confirm({ title: 'Ștergi poza?', message: '...', confirmLabel: 'Șterge' })) { ... }
//   ... și {confirmDialog} pus undeva în JSX-ul ecranului.

import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n/LanguageContext.js';

export function useConfirm() {
  // request = întrebarea afișată acum (null = fereastra e închisă)
  const [request, setRequest] = useState(null);

  // Deschide fereastra și întoarce o promisiune: true = confirmat, false = renunțat
  function confirm(options) {
    return new Promise(resolve => setRequest({ ...options, resolve }));
  }

  function close(answer) {
    request.resolve(answer);
    setRequest(null);
  }

  const dialog = request && <ConfirmDialog {...request} onClose={close} />;
  return [dialog, confirm];
}

function ConfirmDialog({ title, message, confirmLabel, danger = true, onClose }) {
  const t = useT();
  const confirmRef = useRef(null);

  // La deschidere: focus pe butonul acțiunii; tasta Escape înseamnă „Renunță”
  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = event => { if (event.key === 'Escape') onClose(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    // Un clic pe fundal, în afara cardului, închide fereastra fără să facă nimic
    <div className="dialog-backdrop" onClick={() => onClose(false)}>
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={event => event.stopPropagation()}
      >
        <h2 id="dialog-title" className="dialog-title">{title}</h2>
        {message && <p className="dialog-message">{message}</p>}
        <div className="actions">
          <button className="btn" type="button" onClick={() => onClose(false)}>{t('common.cancel')}</button>
          <button
            ref={confirmRef}
            className={danger ? 'btn btn-danger-solid' : 'btn btn-primary'}
            type="button"
            onClick={() => onClose(true)}
          >
            {confirmLabel ?? t('dialog.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
