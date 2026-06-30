import DiffBadge from '../common/DiffBadge';
import HighlightedDiffText from '../common/HighlightedDiffText';

export default function DiffItem({ diff, leftLabel = 'Left', rightLabel = 'Right' }) {
  const pathLabel = diff.path.length ? diff.path.join('.') : 'root';

  return (
    <article className={`diff-item diff-${diff.type}`}>
      <div className="diff-item-header">
        <code className="diff-path">{pathLabel}</code>
        <DiffBadge type={diff.type} />
      </div>
      <div className="diff-values">
        <HighlightedDiffText
          leftValue={diff.leftValue}
          rightValue={diff.rightValue}
          leftLabel={leftLabel}
          rightLabel={rightLabel}
        />
      </div>
    </article>
  );
}
