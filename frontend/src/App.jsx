import { useState } from "react";
import Header from "./components/Header.jsx";
import JourneyRail from "./components/JourneyRail.jsx";
import Home from "./pages/Home.jsx";
import PatientDetails from "./pages/PatientDetails.jsx";
import Symptoms from "./pages/Symptoms.jsx";
import Emergency from "./pages/Emergency.jsx";
import AiPayment from "./pages/AiPayment.jsx";
import Result from "./pages/Result.jsx";
import Doctors from "./pages/Doctors.jsx";
import Booked from "./pages/Booked.jsx";
import DoctorDashboard from "./pages/DoctorDashboard.jsx";
import Records from "./pages/Records.jsx";

export default function App() {
  const [mode, setMode] = useState("patient");
  const [step, setStep] = useState("home");
  const [patient, setPatient] = useState(null);
  const [currentCase, setCurrentCase] = useState(null);

  function restart() {
    setPatient(null);
    setCurrentCase(null);
    setStep("home");
    setMode("patient");
  }

  function renderPatientStep() {
    switch (step) {
      case "details":
        return (
          <PatientDetails
            onSaved={(p) => {
              setPatient(p);
              setStep("symptoms");
            }}
          />
        );
      case "symptoms":
        return (
          <Symptoms
            patient={patient}
            onSubmitted={(c) => {
              setCurrentCase(c);
              setStep(c.is_emergency ? "emergency" : "payment");
            }}
          />
        );
      case "emergency":
        return <Emergency reason={currentCase.emergency_reason} onRestart={restart} />;
      case "payment":
        return (
          <AiPayment
            caseData={currentCase}
            onPaid={(c) => {
              setCurrentCase(c);
              setStep("result");
            }}
          />
        );
      case "result":
        return (
          <Result
            caseData={currentCase}
            onUpdate={setCurrentCase}
            onFindDoctor={() => setStep("doctors")}
            onRestart={restart}
          />
        );
      case "doctors":
        return (
          <Doctors
            caseData={currentCase}
            onBooked={(c) => {
              setCurrentCase(c);
              setStep("booked");
            }}
            onBack={() => setStep("result")}
          />
        );
      case "booked":
        return <Booked caseData={currentCase} onRestart={restart} />;
      default:
        return <Home onStart={() => setStep("details")} onRecords={() => setMode("records")} />;
    }
  }

  return (
    <div className="app">
      <Header mode={mode} onModeChange={setMode} onHome={restart} reference={patient?.reference} />
      <main className="main">
        {mode === "patient" && step !== "home" && (
          <div className="layout">
            <JourneyRail step={step} caseData={currentCase} />
            <section className="panel">{renderPatientStep()}</section>
          </div>
        )}
        {mode === "patient" && step === "home" && renderPatientStep()}
        {mode === "doctor" && <DoctorDashboard />}
        {mode === "records" && <Records initialReference={patient?.reference} />}
      </main>
      <footer className="footer">
        <p>
          Final year project demo. AI results are preliminary and are not a medical diagnosis. In an
          emergency call <strong>999</strong> or <strong>1199</strong>.
        </p>
      </footer>
    </div>
  );
}
