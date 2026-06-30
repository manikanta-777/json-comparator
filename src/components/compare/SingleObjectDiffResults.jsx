import SummaryStats from '../common/SummaryStats';
import { computeDiffStats } from '../../utils/diffStats';
import DiffItem from './DiffItem';

export default function SingleObjectDiffResults({ diffs, leftLabel, rightLabel }) {
  const stats = computeDiffStats(diffs);

  return (
    <section className="panel panel-results diff-result">
      <div className="panel-header panel-header-results">
        <div>
          <h2 className="panel-title">Differences</h2>
          <p className="panel-subtitle">
            {diffs.length} field{diffs.length !== 1 ? 's' : ''} differ between {leftLabel} and {rightLabel}
          </p>
        </div>
      </div>
      <div className="panel-body">
        <SummaryStats stats={stats} mode="object" />
        <div className="diff-list">
          {diffs.map((item, index) => (
            <DiffItem
              key={`${item.path.join('.')}-${index}`}
              diff={item}
              leftLabel={leftLabel}
              rightLabel={rightLabel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
