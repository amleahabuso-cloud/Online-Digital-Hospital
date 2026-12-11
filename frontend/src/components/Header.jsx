const TABS = [
  { id: "patient", label: "Patient" },
  { id: "records", label: "My Records" },
  { id: "doctor", label: "Doctor Dashboard" },
];

export default function Header({ mode, onModeChange, onHome, reference }) {
  return (
    <header className="header">
      <button type="button" className="brand" onClick={onHome}>
        <span className="brand-mark" aria-hidden="true">+</span>
        <span>
          <span className="brand-name">Digital Hospital</span>
          <span className="brand-sub">Kenya · Online care</span>
        </span>
      </button>

      <nav aria-label="Main">
        <ul className="tabs">
          {TABS.map((tab) => (
            <li key={tab.id}>
              <button
                type="button"
                className={`tab ${mode === tab.id ? "tab-active" : ""}`}
                aria-current={mode === tab.id ? "page" : undefined}
                onClick={() => onModeChange(tab.id)}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {reference && <span className="ref-chip">{reference}</span>}
    </header>
  );
}
