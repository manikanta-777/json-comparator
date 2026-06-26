export default function SummaryStats({ stats, mode = 'object' }) {
  if (mode === 'array') {
    return (
      <div className="summary-stats">
        <div className="stat-card stat-total">
          <span className="stat-value">{stats.all}</span>
          <span className="stat-label">Total objects</span>
        </div>
        <div className="stat-card stat-unchanged">
          <span className="stat-value">{stats.unchanged}</span>
          <span className="stat-label">Unchanged</span>
        </div>
        <div className="stat-card stat-changed">
          <span className="stat-value">{stats.changed}</span>
          <span className="stat-label">Changed</span>
        </div>
        <div className="stat-card stat-added">
          <span className="stat-value">{stats.added}</span>
          <span className="stat-label">Added</span>
        </div>
        <div className="stat-card stat-removed">
          <span className="stat-value">{stats.removed}</span>
          <span className="stat-label">Removed</span>
        </div>
      </div>
    );
  }

  return (
    <div className="summary-stats">
      <div className="stat-card stat-total">
        <span className="stat-value">{stats.all}</span>
        <span className="stat-label">Total differences</span>
      </div>
      <div className="stat-card stat-changed">
        <span className="stat-value">{stats.changed}</span>
        <span className="stat-label">Changed</span>
      </div>
      <div className="stat-card stat-added">
        <span className="stat-value">{stats.added}</span>
        <span className="stat-label">Added</span>
      </div>
      <div className="stat-card stat-removed">
        <span className="stat-value">{stats.removed}</span>
        <span className="stat-label">Removed</span>
      </div>
    </div>
  );
}
