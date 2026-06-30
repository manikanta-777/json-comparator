export const FIELD_COMPARATOR_PRESETS = [
  {
    id: 'pipeDelimitedSorted',
    label: 'Pipe-delimited, order ignored',
    description: 'Split values by "|", sort parts, then compare. Useful when order differs but content is the same.',
    example: '"6|52|47" equals "47|6|52"',
  },
  {
    id: 'commaDelimitedSorted',
    label: 'Comma-delimited, order ignored',
    description: 'Split values by ",", sort parts, then compare.',
    example: '"a,b,c" equals "c,a,b"',
  },
  {
    id: 'trimmed',
    label: 'Trim whitespace',
    description: 'Compare strings after trimming leading and trailing whitespace.',
    example: '" hello " equals "hello"',
  },
  {
    id: 'caseInsensitive',
    label: 'Case insensitive',
    description: 'Compare strings without regard to letter casing.',
    example: '"Hello" equals "hello"',
  },
  {
    id: 'numeric',
    label: 'Numeric equality',
    description: 'Parse both values as numbers and compare. Non-numeric values never match.',
    example: '"42" equals 42',
  },
];

export const CUSTOM_LOGIC_PLACEHOLDER = `(left, right) => {
  const normalize = (value) =>
    value.split('|').map((part) => part.trim()).sort().join('|');
  return normalize(left) === normalize(right);
}`;

export function createEmptyFieldComparatorRule() {
  return {
    id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fieldPath: '',
    matchBy: 'exact',
    logicSource: 'preset',
    presetId: FIELD_COMPARATOR_PRESETS[0].id,
    customLogic: '',
  };
}

export const SAMPLE_FIELD_COMPARATOR_RULE = {
  fieldPath: '_source.KeySPGDeliveryPlatformChanged',
  matchBy: 'fieldName',
  logicSource: 'preset',
  presetId: 'pipeDelimitedSorted',
  customLogic: '',
};
