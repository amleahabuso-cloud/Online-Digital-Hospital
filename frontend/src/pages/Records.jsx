import { useState } from "react";
import { api, ksh } from "../api.js";
import PrescriptionCard from "../components/PrescriptionCard.jsx";

const PATHWAY = { A: "AI assessment", B: "Doctor referral", C: "Emergency" };

export default function Records({ initialReference }) {
  const [reference, setReference] = useState(initialReference || "");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      setData(await api.records(reference.trim()));
    } catch {
      setData(null);
      setError("No patient found with that reference number.");
    }
  }

  return (
    <div className="records">
      <div className="panel-head">
        <p className="eyebrow">Medical records</p>
        <h1 className="panel-title">Find your records</h1>
        <p className="muted">Enter the reference number you received, e.g. GUEST-2026-0001.</p>
      </div>

      <form onSubmit={handleSubmit} className="lookup">
        <label className="field">
          <span className="sr-only">Patient reference</span>
          <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="GUEST-2026-0001" required />
        </label>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      {data && (
        <>
          <section className="card">
            <p className="case-name">{data.patient.full_name}, {data.patient.age}</p>
            <p className="mono case-ref">{data.patient.reference} · {data.patient.county}</p>
          </section>
          <ul className="case-list">
            {data.cases.map((c) => (
              <li key={c.id} className="card case">
                <p className="case-name">
                  {new Date(c.created_at).toLocaleDateString("en-KE")} · {PATHWAY[c.pathway] || "Awaiting payment"}
                </p>
                <p className="muted">{c.symptoms}</p>
                {c.possible_conditions && <p>{c.possible_conditions.join("; ")}</p>}
                {c.payments.filter((p) => p.status === "PAID").map((p) => (
                  <p key={p.id} className="hint">
                    Paid {ksh(p.amount)} ({p.kind === "AI" ? "AI assessment" : "Doctor"}) · M-Pesa {p.mpesa_reference}
                  </p>
                ))}
                {c.prescription && <PrescriptionCard prescription={c.prescription} />}
                {c.appointment && (
                  <p>
                    Consultation with {c.appointment.doctor.name} — {c.appointment.status}
                    {c.appointment.doctor_notes && `: ${c.appointment.doctor_notes}`}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
