import { parseFieldList } from '../utils/pathUtils';

export function createComparisonReport({
  compareMode,
  primaryKeyRules,
  compareFieldsRaw,
  ignoreFieldsRaw,
  compareFields,
  ignoreFields,
  ignoreLeftMissingRightNull,
  fieldComparatorRules,
  leftObjectName,
  rightObjectName,
  leftJson,
  rightJson,
  diffs,
  groupedDiffs,
}) {
  const report = {
    generatedAt: new Date().toISOString(),
    compareMode,
    primaryKeyRules,
    compareFieldsRaw: compareFieldsRaw ?? compareFields ?? '',
    ignoreFieldsRaw: ignoreFieldsRaw ?? ignoreFields ?? '',
    ignoreLeftMissingRightNull,
    fieldComparatorRules,
    leftObjectName,
    rightObjectName,
    compareFields: parseFieldList(compareFieldsRaw ?? compareFields ?? ''),
    ignoreFields: parseFieldList(ignoreFieldsRaw ?? ignoreFields ?? ''),
    leftJson,
    rightJson,
    summary: {},
    results: null,
  };

  if (compareMode === 'array') {
    const counts = groupedDiffs.reduce(
      (acc, group) => {
        acc[group.type] = (acc[group.type] || 0) + 1;
        return acc;
      },
      { all: groupedDiffs.length, unchanged: 0, changed: 0, added: 0, removed: 0 }
    );

    report.summary = {
      totalObjects: groupedDiffs.length,
      counts,
      totalChangedDiffEntries: groupedDiffs.reduce(
        (sum, group) => sum + (group.diffs?.length || 0),
        0
      ),
    };
    report.results = groupedDiffs.map(({ keyField, keyValue, type, leftItem, rightItem, diffs: groupDiffs }) => ({
      keyField,
      keyValue,
      type,
      leftItem,
      rightItem,
      diffs: groupDiffs,
    }));
  } else {
    const counts = diffs.reduce(
      (acc, item) => {
        acc[item.type] = (acc[item.type] || 0) + 1;
        return acc;
      },
      { all: diffs.length, changed: 0, added: 0, removed: 0 }
    );

    report.summary = counts;
    report.results = diffs;
  }

  return report;
}
