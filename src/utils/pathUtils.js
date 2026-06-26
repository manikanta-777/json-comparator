export function typeOf(value) {
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  return typeof value;
}

export function getNestedFieldValue(item, path) {
  if (!path) return undefined;
  return path.split('.').reduce((current, segment) => {
    if (current && typeof current === 'object') {
      return current[segment];
    }
    return undefined;
  }, item);
}

export function parseFieldList(text) {
  return String(text || '')
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizePath(pathArray) {
  return pathArray.join('.');
}

export function isIgnoredPath(path, ignoreFields) {
  return ignoreFields.some((ignorePath) => {
    return ignorePath === path || path.startsWith(`${ignorePath}.`);
  });
}

export function shouldComparePath(path, compareFields) {
  if (!compareFields.length) return true;
  if (!path) return true;
  return compareFields.some((field) => {
    return field === path || field.startsWith(`${path}.`) || path.startsWith(`${field}.`);
  });
}
