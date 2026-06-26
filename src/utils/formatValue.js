export function formatValue(value) {
  return value === undefined ? '«missing»' : JSON.stringify(value, null, 2);
}
