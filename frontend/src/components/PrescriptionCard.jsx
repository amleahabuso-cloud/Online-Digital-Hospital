const STATUS_TEXT = {
  PENDING: "Awaiting clinician approval",
  APPROVED: "Approved e-prescription",
  DECLINED: "Declined by clinician",
};

export default function PrescriptionCard({ prescription }) {
  const { status } = prescription;
  return (
    <section className={`rx rx-${status.toLowerCase()}`} aria-label="Prescription">
      <div className="rx-head">
        <span className="rx-symbol" aria-hidden="true">Rx</span>
        <span className="rx-status">{STATUS_TEXT[status]}</span>
      </div>
      <p className="rx-med">
        {prescription.medication} <span>{prescription.dosage}</span>
      </p>
      <p className="rx-line">{prescription.frequency} · {prescription.duration}</p>
      <p className="rx-line">{prescription.instructions}</p>
      {prescription.reviewed_by_name && (
        <p className="rx-sign">
          Reviewed by {prescription.reviewed_by_name} on {new Date(prescription.reviewed_at).toLocaleString("en-KE")}
        </p>
      )}
      {status === "DECLINED" && (
        <p className="rx-line">The clinician recommends a doctor consultation instead.</p>
      )}
    </section>
  );
}
