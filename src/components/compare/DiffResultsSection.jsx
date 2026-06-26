import StatusMessage from '../common/StatusMessage';
import ObjectDiffResults from './ObjectDiffResults';
import SingleObjectDiffResults from './SingleObjectDiffResults';

export default function DiffResultsSection({
  compareMode,
  diffs,
  groupedDiffs,
  error,
  activeObjectTab,
  onTabChange,
}) {
  if (compareMode === 'array') {
    if (groupedDiffs) {
      return (
        <ObjectDiffResults
          groupedDiffs={groupedDiffs}
          activeObjectTab={activeObjectTab}
          onTabChange={onTabChange}
        />
      );
    }

    if (!error) {
      return <StatusMessage variant="success">No matching objects were found.</StatusMessage>;
    }

    return null;
  }

  if (diffs.length > 0) {
    return <SingleObjectDiffResults diffs={diffs} />;
  }

  if (!error) {
    return (
      <StatusMessage variant="success">
        No differences found. The JSON values are equivalent.
      </StatusMessage>
    );
  }

  return null;
}
