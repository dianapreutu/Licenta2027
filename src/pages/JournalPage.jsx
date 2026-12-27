// JournalPage.jsx
// Jurnalul: îngrijirile urmate și simptomele notate de utilizator.
// Datele de aici vor apărea mai târziu pe graficul de evoluție, lângă măsurătorile din poze.

import { useEffect, useState } from 'react';
import {
  addCare, getAllCare, deleteCare, updateCare,
  addSymptom, getAllSymptoms, deleteSymptom
} from '../services/storage.js';
import { daysBetween, formatDay, toDateInputValue } from '../services/format.js';
import { useConfirm } from '../components/ConfirmDialog.jsx';
import { useT } from '../i18n/LanguageContext.js';

export default function JournalPage() {
  const t = useT();
  const [tab, setTab] = useState('care'); // „care” = îngrijiri, „symptoms” = simptome

  return (
    <section>
      <div className="segmented">
        <button className={tab === 'care' ? 'active' : ''} onClick={() => setTab('care')}>
          {t('journal.tabCare')}
        </button>
        <button className={tab === 'symptoms' ? 'active' : ''} onClick={() => setTab('symptoms')}>
          {t('journal.tabSymptoms')}
        </button>
      </div>

      {tab === 'care' ? <CareSection /> : <SymptomsSection />}
    </section>
  );
}

// ---------- Îngrijiri ----------

function CareSection() {
  const t = useT();
  const today = toDateInputValue(new Date());
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  const reload = () => getAllCare().then(setItems);
  useEffect(() => { reload(); }, []);

  async function handleAdd(event) {
    event.preventDefault(); // formularul nu reîncarcă pagina
    await addCare({ name: name.trim(), startDate, endDate: endDate || null, notes: notes.trim() });
    setName('');
    setEndDate('');
    setNotes('');
    reload();
  }

  // Încheie o îngrijire în curs, cu data de azi
  async function handleEnd(id) {
    await updateCare(id, { endDate: today });
    reload();
  }

  const [confirmDialog, confirm] = useConfirm();

  async function handleDelete(id) {
    const ok = await confirm({
      title: t('journal.deleteCareTitle'),
      message: t('journal.deleteCareMessage'),
      confirmLabel: t('common.delete')
    });
    if (ok) {
      await deleteCare(id);
      reload();
    }
  }

  return (
    <>
      {confirmDialog}
      <form className="form-card" onSubmit={handleAdd}>
        <h3>{t('journal.addCare')}</h3>
        <label className="field">
          {t('journal.name')}
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('journal.namePlaceholder')}
            required
          />
        </label>
        <div className="field-row">
          <label className="field">
            {t('journal.start')}
            <input type="date" value={startDate} max={today} onChange={e => setStartDate(e.target.value)} required />
          </label>
          <label className="field">
            {t('journal.end')}
            <input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} />
          </label>
        </div>
        <label className="field">
          {t('journal.notes')}
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows="2"
            placeholder={t('journal.careNotesPlaceholder')}
          />
        </label>
        <button className="btn btn-primary btn-full" type="submit">{t('journal.add')}</button>
      </form>

      {items.length === 0 ? (
        <p className="empty">{t('journal.noCare')}</p>
      ) : (
        <ul className="entry-list">
          {items.map(item => {
            const ongoing = !item.endDate || item.endDate >= today;
            return (
              <li key={item.id} className="entry">
                <div>
                  <div className="entry-title">
                    {item.name}
                    {ongoing && (
                      <span className="badge badge-active">{item.endDate === today ? t('journal.lastDay') : t('journal.ongoing')}</span>
                    )}
                  </div>
                  <div className="muted">
                    {item.endDate
                      ? t('journal.careRange', { start: formatDay(item.startDate), end: formatDay(item.endDate) })
                      : t('journal.careOngoing', { start: formatDay(item.startDate), day: daysBetween(item.startDate, today) + 1 })}
                  </div>
                  {item.notes && <div className="entry-notes">{item.notes}</div>}
                  {!item.endDate && (
                    <button className="link-small" onClick={() => handleEnd(item.id)}>{t('journal.endToday')}</button>
                  )}
                </div>
                <button className="icon-btn" onClick={() => handleDelete(item.id)} aria-label={t('common.delete')}>×</button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// ---------- Simptome ----------

// Textele fiecărui simptom sunt în dicționar: journal.symptom<Nume> și journal.symptom<Nume>Short
const SYMPTOMS = [
  { key: 'itch', text: 'journal.symptomItch', short: 'journal.symptomItchShort' },
  { key: 'pain', text: 'journal.symptomPain', short: 'journal.symptomPainShort' },
  { key: 'tightness', text: 'journal.symptomTightness', short: 'journal.symptomTightnessShort' }
];

function SymptomsSection() {
  const t = useT();
  const today = toDateInputValue(new Date());
  const [items, setItems] = useState([]);
  const [date, setDate] = useState(today);
  const [values, setValues] = useState({ itch: 1, pain: 1, tightness: 1 });
  const [notes, setNotes] = useState('');

  const reload = () => getAllSymptoms().then(setItems);
  useEffect(() => { reload(); }, []);

  async function handleAdd(event) {
    event.preventDefault();
    await addSymptom({ date, ...values, notes: notes.trim() });
    setValues({ itch: 1, pain: 1, tightness: 1 });
    setNotes('');
    reload();
  }

  const [confirmDialog, confirm] = useConfirm();

  async function handleDelete(id) {
    const ok = await confirm({
      title: t('journal.deleteSymptomTitle'),
      message: t('journal.deleteSymptomMessage'),
      confirmLabel: t('common.delete')
    });
    if (ok) {
      await deleteSymptom(id);
      reload();
    }
  }

  return (
    <>
      {confirmDialog}
      <form className="form-card" onSubmit={handleAdd}>
        <h3>{t('journal.howToday')}</h3>
        <label className="field">
          {t('journal.date')}
          <input type="date" value={date} max={today} onChange={e => setDate(e.target.value)} required />
        </label>

        {SYMPTOMS.map(symptom => (
          <label key={symptom.key} className="field">
            <span className="slider-label">
              {t(symptom.text)}
              <strong>{values[symptom.key]} / 10</strong>
            </span>
            <input
              type="range"
              min="1"
              max="10"
              value={values[symptom.key]}
              onChange={e => setValues({ ...values, [symptom.key]: Number(e.target.value) })}
            />
          </label>
        ))}
        <p className="hint">{t('journal.scaleHint')}</p>

        <label className="field">
          {t('journal.notes')}
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows="2"
            placeholder={t('journal.symptomNotesPlaceholder')}
          />
        </label>

        <button className="btn btn-primary btn-full" type="submit">{t('common.save')}</button>
      </form>

      {items.length === 0 ? (
        <p className="empty">{t('journal.noSymptoms')}</p>
      ) : (
        <ul className="entry-list">
          {items.map(item => (
            <li key={item.id} className="entry">
              <div className="entry-body">
                <div className="entry-title">{formatDay(item.date)}</div>
                {/* O bară pentru fiecare simptom, lungă cât valoarea de la 1 la 10 */}
                <div className="symptom-bars">
                  {SYMPTOMS.map(symptom => (
                    <div key={symptom.key} className="symptom-bar">
                      <span className="symptom-name">{t(symptom.short)}</span>
                      <span className="symptom-track">
                        <span className="symptom-fill" style={{ width: `${item[symptom.key] * 10}%` }} />
                      </span>
                      <span className="symptom-value">{item[symptom.key]}</span>
                    </div>
                  ))}
                </div>
                {item.notes && <div className="entry-notes">{item.notes}</div>}
              </div>
              <button className="icon-btn" onClick={() => handleDelete(item.id)} aria-label={t('common.delete')}>×</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
