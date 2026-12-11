export default function Booked({ caseData, onRestart }) {
  const { appointment, patient } = caseData;
  return (
    <div className="form">
      <div className="panel-head">
        <p className="eyebrow">Consultation confirmed</p>
        <h1 className="panel-title">You&apos;re booked with {appointment.doctor.name}</h1>
        <p className="muted">The doctor has been notified and can see your history and AI report.</p>
      </div>

      <dl className="report">
        <div><dt>Patient reference</dt><dd className="mono">{patient.reference}</dd></div>
        <div><dt>Doctor</dt><dd>{appointment.doctor.name} — {appointment.doctor.specialisation}</dd></div>
        <div><dt>Time</dt><dd>{new Date(appointment.scheduled_for).toLocaleString("en-KE")}</dd></div>
        <div><dt>Method</dt><dd>{appointment.doctor.consultation_method}</dd></div>
        <div><dt>Consultation link</dt><dd className="mono break">{appointment.meeting_link}</dd></div>
      </dl>

      <p className="alert alert-info">Save your reference number to view your records later.</p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onRestart}>Done</button>
      </div>
    </div>
  );
}
