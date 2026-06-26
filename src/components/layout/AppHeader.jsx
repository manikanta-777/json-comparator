export default function AppHeader() {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="9" y1="13" x2="15" y2="13" />
            <line x1="9" y1="17" x2="13" y2="17" />
          </svg>
        </div>
        <div>
          <p className="header-eyebrow">Developer tool</p>
          <h1>JSON Comparator</h1>
        </div>
      </div>
      <p className="header-description">
        Paste two JSON documents, configure comparison rules, and review structured diffs with an exportable PDF report.
      </p>
    </header>
  );
}
