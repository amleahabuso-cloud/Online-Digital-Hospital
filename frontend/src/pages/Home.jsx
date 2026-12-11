const PATHS = [
  {
    tag: "Path A",
    title: "AI assessment",
    text: "Get a preliminary assessment. Any medication is approved by a licensed clinician first.",
  },
  {
    tag: "Path B",
    title: "Doctor referral",
    text: "If the AI is unsure, choose a verified doctor. You see the fee before you pay.",
  },
  {
    tag: "Path C",
    title: "Emergency",
    text: "Warning signs are checked first. Emergency guidance is free and immediate.",
  },
];

export default function Home({ onStart, onRecords }) {
  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Healthcare from wherever you are</p>
        <h1 className="hero-title">See the right care, without the queue.</h1>
        <p className="hero-text">
          Describe your symptoms, pay one fixed fee for an AI-supported assessment, and we guide you to
          the right next step — home care, an approved e-prescription, or a qualified doctor.
        </p>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={onStart}>
            Continue as Guest
          </button>
          <button type="button" className="btn btn-ghost" onClick={onRecords}>
            Existing patient? View records
          </button>
        </div>
        <p className="emergency-note" role="note">
          <strong>Emergency?</strong> Call 999 / 1199 or go to the nearest hospital immediately.
        </p>
      </section>

      <section aria-labelledby="paths-title" className="paths">
        <h2 id="paths-title" className="section-title">How it works</h2>
        <ul className="path-grid">
          {PATHS.map((p) => (
            <li key={p.tag} className="card path-card">
              <span className="path-tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
