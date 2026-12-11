export default function Emergency({ reason, onRestart }) {
  return (
    <div className="emergency" role="alert">
      <p className="eyebrow eyebrow-danger">Path C · Emergency</p>
      <h1 className="panel-title">Seek emergency care now</h1>
      <p>
        We detected a warning sign: <strong>{reason}</strong>. This needs urgent in-person care. No
        payment is required.
      </p>
      <ol className="emergency-steps">
        <li>Call <strong>999</strong> or <strong>1199</strong> (Kenya Red Cross) for an ambulance.</li>
        <li>Go to the nearest hospital emergency department.</li>
        <li>Do not drive yourself. Ask someone to stay with you.</li>
      </ol>
      <div className="actions">
        <a className="btn btn-danger" href="tel:999">Call 999</a>
        <button type="button" className="btn btn-ghost" onClick={onRestart}>Back to home</button>
      </div>
    </div>
  );
}
