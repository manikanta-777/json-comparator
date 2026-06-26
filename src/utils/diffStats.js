export function computeDiffStats(diffs) {
  return diffs.reduce(
    (acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      acc.all += 1;
      return acc;
    },
    { all: 0, changed: 0, added: 0, removed: 0 }
  );
}

export function computeObjectStats(groupedDiffs) {
  const counts = groupedDiffs.reduce(
    (acc, group) => {
      acc[group.type] = (acc[group.type] || 0) + 1;
      return acc;
    },
    { unchanged: 0, changed: 0, added: 0, removed: 0 }
  );

  return {
    all: groupedDiffs.length,
    ...counts,
    totalDiffEntries: groupedDiffs.reduce((sum, group) => sum + (group.diffs?.length || 0), 0),
  };
}
