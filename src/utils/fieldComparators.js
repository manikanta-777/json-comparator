import { FIELD_COMPARATOR_PRESETS } from '../constants/fieldComparatorPresets';

function compareDelimitedSorted(left, right, delimiter) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;

  const normalize = (value) =>
    value
      .split(delimiter)
      .map((part) => part.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .join(delimiter);

  return normalize(left) === normalize(right);
}

export const PRESET_IMPLEMENTATIONS = {
  pipeDelimitedSorted: (left, right) => compareDelimitedSorted(left, right, '|'),
  commaDelimitedSorted: (left, right) => compareDelimitedSorted(left, right, ','),
  trimmed: (left, right) => typeof left === 'string' && typeof right === 'string' && left.trim() === right.trim(),
  caseInsensitive: (left, right) =>
    typeof left === 'string' && typeof right === 'string' && left.toLowerCase() === right.toLowerCase(),
  numeric: (left, right) => {
    const leftNumber = Number(left);
    const rightNumber = Number(right);
    if (Number.isNaN(leftNumber) || Number.isNaN(rightNumber)) return false;
    return leftNumber === rightNumber;
  },
};

function compileCustomComparator(code, ruleIndex, fieldPath) {
  const trimmed = String(code || '').trim();
  if (!trimmed) {
    throw new Error(`Custom comparator for "${fieldPath}" (rule ${ruleIndex + 1}) cannot be empty.`);
  }

  try {
    if (trimmed.includes('=>') || trimmed.startsWith('function')) {
      const comparator = new Function(`return (${trimmed})`)();
      if (typeof comparator !== 'function') {
        throw new Error('Custom comparator must evaluate to a function.');
      }
      return comparator;
    }

    return new Function('left', 'right', trimmed);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid custom comparator for "${fieldPath}" (rule ${ruleIndex + 1}): ${message}`);
  }
}

export function buildFieldComparatorRegistry(rules = []) {
  const registry = {
    exact: new Map(),
    fieldName: new Map(),
  };

  rules.forEach((rule, index) => {
    const fieldPath = String(rule.fieldPath || '').trim();
    if (!fieldPath) return;

    let comparator;
    if (rule.logicSource === 'custom') {
      comparator = compileCustomComparator(rule.customLogic, index, fieldPath);
    } else {
      const presetId = rule.presetId || FIELD_COMPARATOR_PRESETS[0].id;
      comparator = PRESET_IMPLEMENTATIONS[presetId];
      if (!comparator) {
        throw new Error(`Unknown preset "${presetId}" for "${fieldPath}" (rule ${index + 1}).`);
      }
    }

    const target = rule.matchBy === 'fieldName' ? registry.fieldName : registry.exact;
    target.set(fieldPath, comparator);
  });

  return registry;
}

export function areFieldValuesEqual(pathString, leftValue, rightValue, registry) {
  if (!registry) return false;

  const fieldName = pathString.split('.').pop();
  const comparator = registry.exact.get(pathString) || registry.fieldName.get(fieldName);

  if (!comparator) return false;

  try {
    return Boolean(comparator(leftValue, rightValue));
  } catch {
    return false;
  }
}
