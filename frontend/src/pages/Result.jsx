import { useState } from "react";
import { api } from "../api.js";
import PrescriptionCard from "../components/PrescriptionCard.jsx";

export default function Result({ caseData, onUpdate, onFindDoctor, onRestart }) {
  const [checking, setChecking] = useState(false);
  const needsDoctor = caseData.pathway === "B";
  const prescription = caseData.prescription;

  async function refresh() {
    setChecking(true);
    try {
      onUpdate(await api.getCase(caseData.id));
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="form">
      <div className="panel-head">
        <p className="eyebrow">{needsDoctor ? "Path B · Doctor required" : "Path A · AI assessment"}</p>
        <h1 className="panel-title">Your preliminary assessment</h1>
        <p className="muted">This is AI-generated and is not a confirmed diagnosis.</p>
      </div>

      <dl className="report">
        <div>
          <dt>Possible explanation</dt>
          <dd>{caseData.possible_conditions.join("; ")}</dd>
        </div>
        <div>
          <dt>Symptoms considered</dt>
          <dd>{caseData.symptoms}</dd>
        </div>
        <div>
          <dt>Risk level</dt>
          <dd><span className={`risk risk-${caseData.risk_level.toLowerCase()}`}>{caseData.risk_level}</span></dd>
        </div>
        <div>
          <dt>Why</dt>
          <dd>{caseData.reasoning}</dd>
        </div>
        <div>
          <dt>Recommended next step</dt>
          <dd>{caseData.recommendation}</dd>
        </div>
      </dl>

      {needsDoctor ? (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={onFindDoctor}>Find an available doctor</button>
          <button type="button" className="btn btn-ghost" onClick={onRestart}>No thanks — finish</button>
        </div>
      ) : (
        <>
          {prescription ? (
            <PrescriptionCard prescription={prescription} />
          ) : (
            <p className="alert alert-info">No medication needed. Follow the care advice above.</p>
          )}
          <div className="actions">
            {prescription?.status === "PENDING" && (
              <button type="button" className="btn btn-primary" onClick={refresh} disabled={checking}>
                {checking ? "Checking..." : "Check prescription status"}
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={onRestart}>Finish</button>
          </div>
        </>
      )}
    </div>
  );
}
