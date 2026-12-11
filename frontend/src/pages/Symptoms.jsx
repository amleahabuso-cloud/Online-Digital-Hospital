import { useState } from "react";
import { api } from "../api.js";

const COMMON = ["Fever", "Headache", "Cough", "Sore throat", "Stomach pain", "Diarrhoea", "Rash", "Chest pain", "Difficulty breathing"];

export default function Symptoms({ patient, onSubmitted }) {
  const [selected, setSelected] = useState([]);
  const [form, setForm] = useState({
    details: "",
    started: "",
    duration_days: "1",
    severity: "mild",
    trend: "same",
    had_before: false,
    medication_taken: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const toggle = (symptom) =>
    setSelected((s) => (s.includes(symptom) ? s.filter((x) => x !== symptom) : [...s, symptom]));

  async function handleSubmit(e) {
    e.preventDefault();
    const symptoms = [...selected, form.details.trim()].filter(Boolean).join(", ");
    if (!symptoms) {
      setError("Select or describe at least one symptom.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const created = await api.createCase({
        patient_reference: patient.reference,
        symptoms,
        started: form.started || "Not specified",
        duration_days: Number(form.duration_days),
        severity: form.severity,
        trend: form.trend,
        had_before: form.had_before,
        medication_taken: form.medication_taken,
      });
      onSubmitted(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="panel-head">
        <p className="eyebrow">Step 2</p>
        <h1 className="panel-title">What are you experiencing?</h1>
        <p className="muted">Hi {patient.full_name.split(" ")[0]}, tell us about your symptoms.</p>
      </div>

      <fieldset className="fieldset">
        <legend>Select symptoms</legend>
        <div className="chips">
          {COMMON.map((s) => (
            <button
              type="button"
              key={s}
              className={`chip ${selected.includes(s) ? "chip-on" : ""}`}
              aria-pressed={selected.includes(s)}
              onClick={() => toggle(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <label className="field">
          <span>Describe anything else</span>
          <textarea name="details" rows="3" value={form.details} onChange={update} placeholder="e.g. Runny nose and sneezing since Monday" />
        </label>
      </fieldset>

      <fieldset className="fieldset">
        <legend>About the symptoms</legend>
        <div className="grid-2">
          <label className="field">
            <span>When did they begin?</span>
            <input name="started" placeholder="e.g. Two days ago" value={form.started} onChange={update} />
          </label>
          <label className="field">
            <span>How many days so far?</span>
            <input name="duration_days" type="number" min="0" max="365" value={form.duration_days} onChange={update} required />
          </label>
          <label className="field">
            <span>How severe?</span>
            <select name="severity" value={form.severity} onChange={update}>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </label>
          <label className="field">
            <span>Getting better or worse?</span>
            <select name="trend" value={form.trend} onChange={update}>
              <option value="better">Getting better</option>
              <option value="same">About the same</option>
              <option value="worse">Getting worse</option>
            </select>
          </label>
          <label className="field field-wide">
            <span>Medication already taken</span>
            <input name="medication_taken" value={form.medication_taken} onChange={update} />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" name="had_before" checked={form.had_before} onChange={update} />
          <span>I have had these symptoms before</span>
        </label>
      </fieldset>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Checking..." : "Submit symptoms"}
        </button>
      </div>
    </form>
  );
}
