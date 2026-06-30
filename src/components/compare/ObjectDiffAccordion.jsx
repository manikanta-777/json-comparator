import DiffBadge from '../common/DiffBadge';
import StatusMessage from '../common/StatusMessage';
import { collectHighlightKeys } from '../../utils/collectHighlightKeys';
import { downloadObjectDiffPdf } from '../../services/downloadObjectDiffPdf';
import DiffItem from './DiffItem';
import JsonPreview from './JsonPreview';

export default function ObjectDiffAccordion({
  group,
  leftLabel,
  rightLabel,
  comparisonSettings,
}) {
  const handleDownloadObjectDiff = () => {
    const fileName = `object-diff-${group.keyField}=${group.keyValue}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.pdf`;
    downloadObjectDiffPdf(group, fileName, comparisonSettings);
  };

  return (
    <details className={`accordion-item accordion-${group.type}`}>
      <summary>
        <span className="accordion-chevron" aria-hidden="true" />
        <span className="accordion-title">
          <code>{group.keyField}={group.keyValue}</code>
        </span>
        <DiffBadge type={group.type} />
        {group.type !== 'unchanged' && (
          <button
            type="button"
            className="accordion-download-btn"
            onClick={(e) => {
              e.preventDefault();
              handleDownloadObjectDiff();
            }}
            title="Download this object difference as PDF"
          >
            ⬇
          </button>
        )}
      </summary>
      <div className="accordion-body">
        <div className="object-side-by-side">
          <div className="object-preview">
            <span className="object-preview-label object-preview-label-left">{leftLabel} object</span>
            <JsonPreview
              value={group.leftItem}
              highlightKeys={collectHighlightKeys(group.diffs || [])}
              missingLabel={`Missing object in ${leftLabel} JSON`}
            />
          </div>
          <div className="object-preview">
            <span className="object-preview-label object-preview-label-right">{rightLabel} object</span>
            <JsonPreview
              value={group.rightItem}
              highlightKeys={collectHighlightKeys(group.diffs || [])}
              missingLabel={`Missing object in ${rightLabel} JSON`}
            />
          </div>
        </div>

        {group.type === 'unchanged' && (
          <StatusMessage variant="success">No differences found for this object.</StatusMessage>
        )}

        {group.type === 'added' && (
          <p className="diff-note">Object was added in the {rightLabel} input.</p>
        )}

        {group.type === 'removed' && (
          <p className="diff-note">Object was removed from the {rightLabel} input.</p>
        )}

        {group.type === 'changed' && (
          <div className="diff-list">
            {group.diffs.map((item, index) => (
              <DiffItem
                key={`${item.path.join('.')}-${index}`}
                diff={item}
                leftLabel={leftLabel}
                rightLabel={rightLabel}
              />
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
