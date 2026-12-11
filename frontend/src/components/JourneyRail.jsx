const BASE_STEPS = [
  { id: "details", label: "Your details", hint: "Personal info & history" },
  { id: "symptoms", label: "Symptoms", hint: "Guided questionnaire" },
  { id: "screening", label: "Emergency check", hint: "Before any payment" },
  { id: "payment", label: "AI fee", hint: "Fixed, paid once" },
  { id: "result", label: "AI assessment", hint: "Preliminary result" },
];

const DOCTOR_STEPS = [
  { id: "doctors", label: "Choose doctor", hint: "Fee shown upfront" },
  { id: "booked", label: "Consultation", hint: "Booked & confirmed" },
];

const ORDER = ["details", "symptoms", "screening", "payment", "result", "doctors", "booked"];

export default function JourneyRail({ step, caseData }) {
  if (step === "emergency") {
    return (
      <aside className="rail rail-emergency" aria-label="Care journey">
        <p className="rail-title">Care journey</p>
        <p className="rail-emergency-text">Emergency pathway — go to the nearest facility now.</p>
      </aside>
    );
  }

  const showDoctorSteps = caseData?.pathway === "B";
  const steps = showDoctorSteps ? [...BASE_STEPS, ...DOCTOR_STEPS] : BASE_STEPS;
  const currentIndex = ORDER.indexOf(step);

  return (
    <aside className="rail" aria-label="Care journey">
      <p className="rail-title">Care journey</p>
      <ol className="rail-list">
        {steps.map((s) => {
          const index = ORDER.indexOf(s.id);
          const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "todo";
          return (
            <li key={s.id} className={`rail-step rail-${state}`} aria-current={state === "current" ? "step" : undefined}>
              <span className="rail-dot" aria-hidden="true" />
              <span>
                <span className="rail-label">{s.label}</span>
                <span className="rail-hint">{s.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
