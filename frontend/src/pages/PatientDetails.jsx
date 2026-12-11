import { useState } from "react";
import { api } from "../api.js";

const INITIAL = {
  full_name: "",
  age: "",
  gender: "",
  phone: "",
  email: "",
  county: "",
  conditions: "",
  allergies: "",
  medications: "",
  surgeries: "",
  family_history: "",
  is_pregnant: false,
  consent: false,
};

export default function PatientDetails({ onSaved }) {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const patient = await api.createPatient({ ...form, age: Number(form.age) });
      onSaved(patient);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="panel-head">
        <p className="eyebrow">Step 1</p>
        <h1 className="panel-title">Your details & medical history</h1>
        <p className="muted">No account needed. We create a temporary patient reference for you.</p>
      </div>

      <fieldset className="fieldset">
        <legend>Personal details</legend>
        <div className="grid-2">
          <label className="field">
            <span>Full name</span>
            <input name="full_name" value={form.full_name} onChange={update} required />
          </label>
          <label className="field">
            <span>Age</span>
            <input name="age" type="number" min="0" max="120" value={form.age} onChange={update} required />
          </label>
          <label className="field">
            <span>Gender</span>
            <select name="gender" value={form.gender} onChange={update}>
              <option value="">Prefer not to say</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
          <label className="field">
            <span>Phone number</span>
            <input name="phone" type="tel" placeholder="0712 345 678" value={form.phone} onChange={update} required />
          </label>
          <label className="field">
            <span>Email (optional)</span>
            <input name="email" type="email" value={form.email} onChange={update} />
          </label>
          <label className="field">
            <span>County / location</span>
            <input name="county" placeholder="e.g. Nairobi" value={form.county} onChange={update} required />
          </label>
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Medical history</legend>
        <div className="grid-2">
          <label className="field">
            <span>Existing conditions</span>
            <input name="conditions" placeholder="e.g. Asthma, diabetes" value={form.conditions} onChange={update} />
          </label>
          <label className="field">
            <span>Known allergies</span>
            <input name="allergies" placeholder="e.g. Penicillin" value={form.allergies} onChange={update} />
          </label>
          <label className="field">
            <span>Current medication</span>
            <input name="medications" value={form.medications} onChange={update} />
          </label>
          <label className="field">
            <span>Previous surgeries</span>
            <input name="surgeries" value={form.surgeries} onChange={update} />
          </label>
          <label className="field field-wide">
            <span>Family medical history</span>
            <input name="family_history" value={form.family_history} onChange={update} />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" name="is_pregnant" checked={form.is_pregnant} onChange={update} />
          <span>I am currently pregnant</span>
        </label>
      </fieldset>

      <label className="check consent">
        <input type="checkbox" name="consent" checked={form.consent} onChange={update} required />
        <span>
          I consent to the collection and processing of my medical information under the Kenya Data
          Protection Act.
        </span>
      </label>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Continue to symptoms"}
        </button>
      </div>
    </form>
  );
}
