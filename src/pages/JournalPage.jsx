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

export default function JournalPage() {
  const [tab, setTab] = useState('care'); // „care” = îngrijiri, „symptoms” = simptome

  return (
    <section>
      <div className="segmented">
        <button className={tab === 'care' ? 'active' : ''} onClick={() => setTab('care')}>
          Îngrijiri
        </button>
        <button className={tab === 'symptoms' ? 'active' : ''} onClick={() => setTab('symptoms')}>
          Simptome
        </button>
      </div>

      {tab === 'care' ? <CareSection /> : <SymptomsSection />}
    </section>
  );
}

// ---------- Îngrijiri ----------

function CareSection() {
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
      title: 'Ștergi îngrijirea?',
      message: 'Îngrijirea și notițele ei vor fi șterse din jurnal.',
      confirmLabel: 'Șterge'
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
        <h3>Adaugă o îngrijire</h3>
        <label className="field">
          Denumire
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="de ex. gel cu silicon, masaj, plasturi"
            required
          />
        </label>
        <div className="field-row">
          <label className="field">
            Început
            <input type="date" value={startDate} max={today} onChange={e => setStartDate(e.target.value)} required />
          </label>
          <label className="field">
            Sfârșit (opțional)
            <input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} />
          </label>
        </div>
        <label className="field">
          Notițe (opțional)
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows="2"
            placeholder="de ex. de două ori pe zi, recomandat la control"
          />
        </label>
        <button className="btn btn-primary btn-full" type="submit">Adaugă</button>
      </form>

      {items.length === 0 ? (
        <p className="empty">Nu ai adăugat încă nicio îngrijire.</p>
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
                      <span className="badge badge-active">{item.endDate === today ? 'ultima zi' : 'în curs'}</span>
                    )}
                  </div>
                  <div className="muted">
                    din {formatDay(item.startDate)}
                    {item.endDate
                      ? ` până pe ${formatDay(item.endDate)}`
                      : `, ziua ${daysBetween(item.startDate, today) + 1}`}
                  </div>
                  {item.notes && <div className="entry-notes">{item.notes}</div>}
                  {!item.endDate && (
                    <button className="link-small" onClick={() => handleEnd(item.id)}>Încheie azi</button>
                  )}
                </div>
                <button className="icon-btn" onClick={() => handleDelete(item.id)} aria-label="Șterge">×</button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// ---------- Simptome ----------

const SYMPTOMS = [
  { key: 'itch', label: 'Iritație', short: 'Iritație' },
  { key: 'pain', label: 'Durere', short: 'Durere' },
  { key: 'tightness', label: 'Senzație de tensiune', short: 'Tensiune' }
];

function SymptomsSection() {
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
      title: 'Ștergi înregistrarea?',
      message: 'Valorile simptomelor din această zi vor fi șterse din jurnal.',
      confirmLabel: 'Șterge'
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
        <h3>Cum te simți azi?</h3>
        <label className="field">
          Data
          <input type="date" value={date} max={today} onChange={e => setDate(e.target.value)} required />
        </label>

        {SYMPTOMS.map(symptom => (
          <label key={symptom.key} className="field">
            <span className="slider-label">
              {symptom.label}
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
        <p className="hint">1 = deloc, 10 = foarte puternic</p>

        <label className="field">
          Notițe (opțional)
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows="2"
            placeholder="de ex. mai roșie după sport, mă strânge hainele"
          />
        </label>

        <button className="btn btn-primary btn-full" type="submit">Salvează</button>
      </form>

      {items.length === 0 ? (
        <p className="empty">Nu ai notat încă niciun simptom.</p>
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
                      <span className="symptom-name">{symptom.short}</span>
                      <span className="symptom-track">
                        <span className="symptom-fill" style={{ width: `${item[symptom.key] * 10}%` }} />
                      </span>
                      <span className="symptom-value">{item[symptom.key]}</span>
                    </div>
                  ))}
                </div>
                {item.notes && <div className="entry-notes">{item.notes}</div>}
              </div>
              <button className="icon-btn" onClick={() => handleDelete(item.id)} aria-label="Șterge">×</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
