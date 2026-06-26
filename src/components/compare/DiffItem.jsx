import DiffBadge from '../common/DiffBadge';
import { formatValue } from '../../utils/formatValue';

export default function DiffItem({ diff }) {
  const pathLabel = diff.path.length ? diff.path.join('.') : 'root';

  return (
    <article className={`diff-item diff-${diff.type}`}>
      <div className="diff-item-header">
        <code className="diff-path">{pathLabel}</code>
        <DiffBadge type={diff.type} />
      </div>
      <div className="diff-values">
        <div className="diff-value diff-value-left">
          <span className="diff-value-label">Left</span>
          <pre>{formatValue(diff.leftValue)}</pre>
        </div>
        <div className="diff-value diff-value-right">
          <span className="diff-value-label">Right</span>
          <pre>{formatValue(diff.rightValue)}</pre>
        </div>
      </div>
    </article>
  );
}
