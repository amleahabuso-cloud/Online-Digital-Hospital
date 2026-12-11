import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const result = await api.dashboard();
    setData(result);
    setDoctorId((current) => current || String(result.doctors[0]?.id ?? ""));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) return <p className="muted">Loading dashboard...</p>;

  return (
    <div className="dashboard">
      <div className="dash-head">
        <div>
          <p className="eyebrow">Clinician portal</p>
          <h1 className="panel-title">Doctor dashboard</h1>
        </div>
        <label className="field dash-select">
          <span>Signed in as</span>
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            {data.doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      <section aria-labelledby="rx-title" className="dash-section">
        <h2 id="rx-title" className="section-title">
          Prescriptions awaiting review <span className="count">{data.pending_prescriptions.length}</span>
        </h2>
        {data.pending_prescriptions.length === 0 && <p className="muted">Nothing to review right now.</p>}
        <ul className="case-list">
          {data.pending_prescriptions.map((c) => (
            <li key={c.id} className="card case">
              <CaseSummary c={c} />
              <p className="case-rx">
                <strong>Proposed:</strong> {c.prescription.medication} {c.prescription.dosage}, {c.prescription.frequency}, {c.prescription.duration}
              </p>
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={() => run(() => api.reviewPrescription(c.prescription.id, doctorId, "approve"))}>
                  Approve
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => run(() => api.reviewPrescription(c.prescription.id, doctorId, "decline"))}>
                  Decline
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="appt-title" className="dash-section">
        <h2 id="appt-title" className="section-title">
          Consultations <span className="count">{data.appointments.length}</span>
        </h2>
        {data.appointments.length === 0 && <p className="muted">No booked consultations yet.</p>}
        <ul className="case-list">
          {data.appointments.map((c) => (
            <li key={c.id} className="card case">
              <CaseSummary c={c} />
              <p className="case-rx">
                <strong>{c.appointment.doctor.name}</strong> · {new Date(c.appointment.scheduled_for).toLocaleString("en-KE")} ·{" "}
                <span className={`status status-${c.appointment.status.toLowerCase()}`}>{c.appointment.status}</span>
              </p>
              {c.appointment.status === "COMPLETED" ? (
                <p className="muted"><strong>Notes:</strong> {c.appointment.doctor_notes}</p>
              ) : (
                <div className="notes">
                  <label className="field">
                    <span>Diagnosis & treatment plan</span>
                    <textarea
                      rows="2"
                      value={notes[c.appointment.id] || ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [c.appointment.id]: e.target.value }))}
                    />
                  </label>
                  <button type="button" className="btn btn-primary" onClick={() => run(() => api.completeConsultation(c.appointment.id, notes[c.appointment.id] || ""))}>
                    Complete consultation
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function CaseSummary({ c }) {
  return (
    <div className="case-top">
      <div>
        <p className="case-name">{c.patient.full_name}, {c.patient.age}</p>
        <p className="mono case-ref">{c.patient.reference}</p>
      </div>
      <dl className="case-facts">
        <div><dt>Symptoms</dt><dd>{c.symptoms}</dd></div>
        <div><dt>AI assessment</dt><dd>{c.possible_conditions?.join("; ")} ({c.risk_level} risk)</dd></div>
        <div><dt>Allergies</dt><dd>{c.patient.allergies || "None reported"}</dd></div>
        <div><dt>Current medication</dt><dd>{c.patient.medications || "None reported"}</dd></div>
      </dl>
    </div>
  );
}
