import { areFieldValuesEqual, buildFieldComparatorRegistry } from './fieldComparators';
import { parsePrimaryKeyRules } from './primaryKeyRules';
import {
  getNestedFieldValue,
  isIgnoredPath,
  normalizePath,
  parseFieldList,
  shouldComparePath,
  typeOf,
} from './pathUtils';

function hasNestedFieldValue(item, fieldPath) {
  if (!item || typeof item !== 'object') return false;
  const segments = fieldPath.split('.');
  let current = item;
  for (let i = 0; i < segments.length; i += 1) {
    if (current && typeof current === 'object' && segments[i] in current) {
      current = current[segments[i]];
    } else {
      return false;
    }
  }
  return true;
}

export function compareJson(left, right, options = {}) {
  const primaryKeyRules = String(options.primaryKeyRules || '').trim();
  const compareFields = parseFieldList(options.compareFieldsText);
  const ignoreFields = parseFieldList(options.ignoreFieldsText);
  const arrayObjectMode = Boolean(options.arrayObjectMode);
  const ignoreLeftMissingRightNull = Boolean(options.ignoreLeftMissingRightNull);
  const fieldComparatorRegistry = buildFieldComparatorRegistry(options.fieldComparatorRules || []);

  let resolvePrimaryKey = null;
  if (arrayObjectMode) {
    const { rules, defaultKey } = parsePrimaryKeyRules(primaryKeyRules);
    if (!rules.length && !defaultKey) {
      throw new Error('Enter at least one primary key rule or a default rule.');
    }

    resolvePrimaryKey = (item) => {
      for (const rule of rules) {
        if (rule.predicate(item)) {
          return rule.keyField;
        }
      }
      return defaultKey;
    };
  }

  function collectDiffs(leftValue, rightValue, path = []) {
    const diffs = [];

    function compare(leftVal, rightVal, currentPath) {
      const pathString = normalizePath(currentPath);
      if (isIgnoredPath(pathString, ignoreFields)) return;
      if (!shouldComparePath(pathString, compareFields)) return;
      if (areFieldValuesEqual(pathString, leftVal, rightVal, fieldComparatorRegistry)) return;
      if (leftVal === rightVal) return;

      const leftType = typeOf(leftVal);
      const rightType = typeOf(rightVal);

      if (leftType !== rightType) {
        diffs.push({ path: currentPath, leftValue: leftVal, rightValue: rightVal, type: 'changed' });
        return;
      }

      if (leftType === 'object') {
        const leftKeys = Object.keys(leftVal);
        const rightKeys = Object.keys(rightVal);
        const allKeys = [...new Set([...leftKeys, ...rightKeys])];

        allKeys.forEach((key) => {
          const nextPath = [...currentPath, key];
          const nextPathString = normalizePath(nextPath);
          if (isIgnoredPath(nextPathString, ignoreFields)) return;
          if (!shouldComparePath(nextPathString, compareFields)) return;

          const hasLeft = key in leftVal;
          const hasRight = key in rightVal;

          if (hasLeft && !hasRight) {
            // Pre-check: ignore if right field is missing and left field is null
            if (ignoreLeftMissingRightNull && leftVal[key] === null) {
              // Skip this diff
            } else {
              diffs.push({ path: nextPath, leftValue: leftVal[key], rightValue: undefined, type: 'removed' });
            }
          } else if (!hasLeft && hasRight) {
            // Pre-check: ignore if left field is missing and right field is null
            if (ignoreLeftMissingRightNull && rightVal[key] === null) {
              // Skip this diff
            } else {
              diffs.push({ path: nextPath, leftValue: undefined, rightValue: rightVal[key], type: 'added' });
            }
          } else {
            compare(leftVal[key], rightVal[key], nextPath);
          }
        });

        return;
      }

      if (leftType === 'array') {
        const maxLength = Math.max(leftVal.length, rightVal.length);
        for (let index = 0; index < maxLength; index += 1) {
          const nextPath = [...currentPath, index];
          const nextPathString = normalizePath(nextPath);
          if (isIgnoredPath(nextPathString, ignoreFields)) continue;
          if (!shouldComparePath(nextPathString, compareFields)) continue;

          if (index >= leftVal.length) {
            diffs.push({ path: nextPath, leftValue: undefined, rightValue: rightVal[index], type: 'added' });
          } else if (index >= rightVal.length) {
            diffs.push({ path: nextPath, leftValue: leftVal[index], rightValue: undefined, type: 'removed' });
          } else {
            compare(leftVal[index], rightVal[index], nextPath);
          }
        }
        return;
      }

      diffs.push({ path: currentPath, leftValue: leftVal, rightValue: rightVal, type: 'changed' });
    }

    compare(leftValue, rightValue, path);
    return diffs;
  }

  function compareArrayOfObjects(leftArray, rightArray, resolveKey) {
    const leftMap = new Map();
    const rightMap = new Map();
    const leftOrder = [];
    const rightOrder = [];
    const keyFieldMap = new Map();

    leftArray.forEach((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error('Left input must be an array of objects when array-of-objects mode is selected.');
      }
      const keyField = resolveKey(item);
      if (!keyField) {
        throw new Error(`Unable to resolve primary key for left object at index ${index}.`);
      }
      if (!hasNestedFieldValue(item, keyField)) {
        throw new Error(`Missing primary key property "${keyField}" in left object at index ${index}.`);
      }
      const keyValue = String(getNestedFieldValue(item, keyField));
      if (!leftMap.has(keyValue)) leftOrder.push(keyValue);
      leftMap.set(keyValue, { item, keyField });
      keyFieldMap.set(keyValue, keyField);
    });

    rightArray.forEach((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error('Right input must be an array of objects when array-of-objects mode is selected.');
      }
      const keyField = resolveKey(item);
      if (!keyField) {
        throw new Error(`Unable to resolve primary key for right object at index ${index}.`);
      }
      if (!hasNestedFieldValue(item, keyField)) {
        throw new Error(`Missing primary key property "${keyField}" in right object at index ${index}.`);
      }
      const keyValue = String(getNestedFieldValue(item, keyField));
      if (!rightMap.has(keyValue)) rightOrder.push(keyValue);
      rightMap.set(keyValue, { item, keyField });
      keyFieldMap.set(keyValue, keyField);
    });

    const allKeys = [...new Set([...leftOrder, ...rightOrder])];

    return allKeys.map((keyValue) => {
      const leftMeta = leftMap.get(keyValue);
      const rightMeta = rightMap.get(keyValue);
      const keyField = keyFieldMap.get(keyValue) || 'key';

      if (leftMeta === undefined) {
        return {
          keyValue,
          keyField,
          type: 'added',
          leftItem: undefined,
          rightItem: rightMeta.item,
          diffs: [],
        };
      }

      if (rightMeta === undefined) {
        return {
          keyValue,
          keyField,
          type: 'removed',
          leftItem: leftMeta.item,
          rightItem: undefined,
          diffs: [],
        };
      }

      const diffs = collectDiffs(leftMeta.item, rightMeta.item);
      return {
        keyValue,
        keyField,
        type: diffs.length ? 'changed' : 'unchanged',
        leftItem: leftMeta.item,
        rightItem: rightMeta.item,
        diffs,
      };
    });
  }

  if (arrayObjectMode) {
    if (!Array.isArray(left) || !Array.isArray(right)) {
      throw new Error('Select array-of-objects mode only when both inputs are arrays.');
    }
    return compareArrayOfObjects(left, right, resolvePrimaryKey);
  }

  return collectDiffs(left, right);
}
