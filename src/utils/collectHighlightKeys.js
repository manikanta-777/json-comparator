export function collectHighlightKeys(diffs) {
  const keys = new Set();
  diffs.forEach((diff) => {
    diff.path.forEach((segment) => {
      if (typeof segment === 'string') {
        keys.add(segment);
      }
    });
  });
  return keys;
}
