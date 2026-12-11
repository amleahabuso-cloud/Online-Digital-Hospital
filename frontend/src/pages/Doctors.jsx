import { useEffect, useState } from "react";
import { api, ksh } from "../api.js";
import MpesaPay from "../components/MpesaPay.jsx";

export default function Doctors({ caseData, onBooked, onBack }) {
  const [doctors, setDoctors] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;
    api.doctors().then((list) => active && setDoctors(list));
    return () => {
      active = false;
    };
  }, []);

  const aiFee = caseData.payments.find((p) => p.kind === "AI" && p.status === "PAID")?.amount ?? 0;

  return (
    <div className="form">
      <div className="panel-head">
        <p className="eyebrow">Step 4 · Doctor referral</p>
        <h1 className="panel-title">Choose an available doctor</h1>
        <p className="muted">All doctors are KMPDC verified. You will not be charged the AI fee again.</p>
      </div>

      <ul className="doctor-list">
        {doctors.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              className={`doctor ${selected?.id === d.id ? "doctor-on" : ""}`}
              aria-pressed={selected?.id === d.id}
              onClick={() => setSelected(d)}
            >
              <span className="doctor-main">
                <span className="doctor-name">{d.name}</span>
                <span className="doctor-meta">{d.qualification} · {d.specialisation}</span>
                <span className="doctor-meta">{d.doctor_type_display} · {d.consultation_method} · Available today</span>
              </span>
              <span className="doctor-fee">{ksh(d.fee)}</span>
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <div className="price-card">
          <table className="summary">
            <caption className="sr-only">Payment summary</caption>
            <tbody>
              <tr><th scope="row">AI assessment (paid)</th><td>{ksh(aiFee)}</td></tr>
              <tr><th scope="row">Consultation with {selected.name}</th><td>{ksh(selected.fee)}</td></tr>
              <tr className="summary-total"><th scope="row">Total</th><td>{ksh(aiFee + selected.fee)}</td></tr>
            </tbody>
          </table>
          <MpesaPay
            amount={selected.fee}
            defaultPhone={caseData.patient.phone}
            buttonLabel="Pay & book"
            onPay={async (phone) => onBooked(await api.bookDoctor(caseData.id, selected.id, phone))}
          />
        </div>
      )}

      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>Back to assessment</button>
      </div>
    </div>
  );
}
