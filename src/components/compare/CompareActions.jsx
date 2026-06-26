export default function CompareActions({ onCompare, onDownloadReport, canDownloadReport }) {
  return (
    <div className="actions-bar">
      <button type="button" className="btn btn-primary" onClick={onCompare}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        Compare JSON
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onDownloadReport}
        disabled={!canDownloadReport}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Download PDF report
      </button>
    </div>
  );
}
