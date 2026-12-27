// BackupPage.jsx
// Ecranul „Backup”: exportul datelor într-un fișier criptat și importul lor pe alt dispozitiv.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportData, importData } from '../services/backup.js';
import { deleteEverything } from '../services/storage.js';
import { downloadFile, isTouchDevice, shareableFile, shareFile } from '../services/download.js';
import { countText, toDateInputValue } from '../services/format.js';
import { markBackupDone } from '../services/backupReminder.js';
import { useConfirm } from '../components/ConfirmDialog.jsx';
import { useT } from '../i18n/LanguageContext.js';

const MIN_PASSWORD = 8;

export default function BackupPage() {
  const t = useT();
  return (
    <section>
      <p className="muted backup-intro">{t('backup.intro')}</p>
      <ExportSection />
      <ImportSection />
      <DeleteSection />
    </section>
  );
}

// ---------- Export ----------

function ExportSection() {
  const t = useT();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState(null); // { type: 'ok' | 'error' | 'busy', text }
  const [toShare, setToShare] = useState(null); // fișierul de trimis prin meniul de partajare (pe telefon)

  async function handleExport(event) {
    event.preventDefault();
    if (password.length < MIN_PASSWORD) {
      setStatus({ type: 'error', text: t('backup.passwordShort', { min: MIN_PASSWORD }) });
      return;
    }
    if (password !== confirm) {
      setStatus({ type: 'error', text: t('backup.passwordMismatch') });
      return;
    }

    setStatus({ type: 'busy', text: t('backup.encrypting') });
    try {
      const file = await exportData(password);
      const fileName = `scar-monitor-backup-${toDateInputValue(new Date())}.json`;
      const shareable = isTouchDevice() ? shareableFile(file, fileName) : null;
      if (shareable) {
        setToShare(shareable); // pe telefon: butonul de mai jos deschide meniul de partajare
      } else {
        setToShare(null);
        downloadFile(file, fileName);
      }
      markBackupDone();
      setPassword('');
      setConfirm('');
      setStatus({ type: 'ok', text: t('backup.exported') });
    } catch {
      setStatus({ type: 'error', text: t('backup.exportFailed') });
    }
  }

  return (
    <form className="form-card" onSubmit={handleExport}>
      <h3>{t('backup.exportTitle')}</h3>
      <p className="hint">{t('backup.exportHint')}</p>
      <label className="field">
        {t('backup.password', { min: MIN_PASSWORD })}
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" required />
      </label>
      <label className="field">
        {t('backup.confirmPassword')}
        <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" required />
      </label>
      <button className="btn btn-primary btn-full" type="submit" disabled={status?.type === 'busy'}>
        {t('backup.exportTitle')}
      </button>
      <StatusMessage status={status} />
      {toShare && (
        <button type="button" className="btn btn-full" onClick={() => shareFile(toShare)}>
          {t('backup.share')}
        </button>
      )}
    </form>
  );
}

// ---------- Import ----------

function ImportSection() {
  const t = useT();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('add'); // „add” = adaugă, „replace” = înlocuiește
  const [status, setStatus] = useState(null);

  const [confirmDialog, confirm] = useConfirm();

  async function handleImport(event) {
    event.preventDefault();
    if (mode === 'replace') {
      const ok = await confirm({
        title: t('backup.replaceTitle'),
        message: t('backup.replaceMessage'),
        confirmLabel: t('backup.replaceConfirm')
      });
      if (!ok) return;
    }

    setStatus({ type: 'busy', text: t('backup.decrypting') });
    try {
      const counts = await importData(file, password, mode === 'replace');
      setPassword('');
      setStatus({
        type: 'ok',
        text: t('backup.imported', {
          photos: countText(counts.photos, t('unit.photo.one'), t('unit.photo.many')),
          care: countText(counts.care, t('unit.care.one'), t('unit.care.many')),
          symptoms: countText(counts.symptoms, t('unit.symptomEntry.one'), t('unit.symptomEntry.many'))
        })
      });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    }
  }

  return (
    <form className="form-card backup-import" onSubmit={handleImport}>
      {confirmDialog}
      <h3>{t('backup.importTitle')}</h3>
      <label className="field">
        {t('backup.file')}
        <input type="file" accept=".json,application/json" onChange={e => setFile(e.target.files[0] ?? null)} required />
      </label>
      <label className="field">
        {t('backup.filePassword')}
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>

      <fieldset className="choice">
        <legend>{t('backup.modeLegend')}</legend>
        <label>
          <input type="radio" name="mode" checked={mode === 'add'} onChange={() => setMode('add')} />
          {t('backup.modeAdd')}
        </label>
        <label>
          <input type="radio" name="mode" checked={mode === 'replace'} onChange={() => setMode('replace')} />
          {t('backup.modeReplace')}
        </label>
      </fieldset>

      <button className="btn btn-primary btn-full" type="submit" disabled={!file || status?.type === 'busy'}>
        {t('backup.import')}
      </button>
      <StatusMessage status={status} />
      {status?.type === 'ok' && (
        <button className="btn btn-full" type="button" onClick={() => navigate('/istoric')}>{t('backup.viewHistory')}</button>
      )}
    </form>
  );
}

// ---------- Ștergerea tuturor datelor ----------

function DeleteSection() {
  const t = useT();
  const [status, setStatus] = useState(null);

  const [confirmDialog, confirm] = useConfirm();

  async function handleDelete() {
    const ok = await confirm({
      title: t('backup.deleteAskTitle'),
      message: t('backup.deleteAskMessage'),
      confirmLabel: t('backup.deleteAskConfirm')
    });
    if (!ok) return;

    try {
      await deleteEverything();
      setStatus({ type: 'ok', text: t('backup.deleted') });
    } catch {
      setStatus({ type: 'error', text: t('backup.deleteFailed') });
    }
  }

  return (
    <div className="form-card backup-import">
      {confirmDialog}
      <h3>{t('backup.deleteTitle')}</h3>
      <p className="hint">{t('backup.deleteHint')}</p>
      <button className="btn btn-danger btn-full" type="button" onClick={handleDelete}>
        {t('backup.deleteTitle')}
      </button>
      <StatusMessage status={status} />
    </div>
  );
}

// ---------- Ajutătoare ----------

function StatusMessage({ status }) {
  if (!status) return null;
  return <p className={`status status-${status.type}`} role="status">{status.text}</p>;
}
