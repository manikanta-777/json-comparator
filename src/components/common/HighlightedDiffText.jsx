import { getTextDiffSegments } from '../../utils/textDiff';

function HighlightedText({ segments }) {
  return (
    <pre>
      {segments.map((segment, index) => (
        <span
          key={index}
          className={segment.equal ? 'diff-text-equal' : 'diff-text-mismatch'}
        >
          {segment.text}
        </span>
      ))}
    </pre>
  );
}

export default function HighlightedDiffText({ leftValue, rightValue, leftLabel, rightLabel }) {
  const { leftSegments, rightSegments } = getTextDiffSegments(leftValue, rightValue);

  return (
    <>
      <div className="diff-value diff-value-left">
        <span className="diff-value-label">{leftLabel}</span>
        <HighlightedText segments={leftSegments} />
      </div>
      <div className="diff-value diff-value-right">
        <span className="diff-value-label">{rightLabel}</span>
        <HighlightedText segments={rightSegments} />
      </div>
    </>
  );
}

export { HighlightedText, getTextDiffSegments };
