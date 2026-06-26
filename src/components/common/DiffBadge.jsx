const LABELS = {
  changed: 'Changed',
  added: 'Added',
  removed: 'Removed',
  unchanged: 'Unchanged',
};

export default function DiffBadge({ type }) {
  return <span className={`diff-badge diff-badge-${type}`}>{LABELS[type] || type}</span>;
}
