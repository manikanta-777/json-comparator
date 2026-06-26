import { getNestedFieldValue } from './pathUtils';

function parseRuleValue(rawValue) {
  if (/^".*"$/.test(rawValue) || /^'.*'$/.test(rawValue)) {
    return rawValue.slice(1, -1);
  }

  if (/^(true|false|null)$/i.test(rawValue)) {
    return JSON.parse(rawValue.toLowerCase());
  }

  const numeric = Number(rawValue);
  if (!Number.isNaN(numeric) && rawValue.trim() !== '') {
    return numeric;
  }

  return rawValue;
}

function evaluateCondition(item, condition) {
  const actualValue = getNestedFieldValue(item, condition.fieldPath);
  const expectedValue = condition.expected;

  if (condition.operator === '==') {
    return actualValue === expectedValue;
  }
  return actualValue !== expectedValue;
}

function parseExpression(expr) {
  expr = expr.trim();
  
  // Handle nested parentheses recursively
  const parseOr = (str) => {
    let depth = 0;
    let lastSplit = 0;
    const orClauses = [];

    for (let i = 0; i < str.length; i += 1) {
      const char = str[i];
      if (char === '(') depth += 1;
      if (char === ')') depth -= 1;

      // Look for ' or ' at depth 0
      if (depth === 0 && i + 4 <= str.length) {
        const substr = str.substring(i, i + 4).toLowerCase();
        if (substr === ' or ') {
          orClauses.push(str.substring(lastSplit, i).trim());
          lastSplit = i + 4;
        }
      }
    }
    orClauses.push(str.substring(lastSplit).trim());
    return orClauses.filter(Boolean);
  };

  const parseAnd = (str) => {
    let depth = 0;
    let lastSplit = 0;
    const andClauses = [];

    for (let i = 0; i < str.length; i += 1) {
      const char = str[i];
      if (char === '(') depth += 1;
      if (char === ')') depth -= 1;

      // Look for ' and ' at depth 0
      if (depth === 0 && i + 5 <= str.length) {
        const substr = str.substring(i, i + 5).toLowerCase();
        if (substr === ' and ') {
          andClauses.push(str.substring(lastSplit, i).trim());
          lastSplit = i + 5;
        }
      }
    }
    andClauses.push(str.substring(lastSplit).trim());
    return andClauses.filter(Boolean);
  };

  const parseCondition = (str) => {
    str = str.trim();
    if (str.startsWith('(') && str.endsWith(')')) {
      return parseExpression(str.slice(1, -1));
    }

    const match = str.match(/^([\w.\-]+)\s*(==|!=)\s*(.+)$/);
    if (!match) {
      throw new Error(`Invalid rule condition: ${str}`);
    }
    const [, fieldPath, operator, rawValue] = match;
    return {
      type: 'condition',
      fieldPath,
      operator,
      expected: parseRuleValue(rawValue.trim()),
    };
  };

  const orClauses = parseOr(expr);
  if (orClauses.length > 1) {
    return {
      type: 'or',
      operands: orClauses.map((clause) => parseExpression(clause)),
    };
  }

  const andClauses = parseAnd(expr);
  if (andClauses.length > 1) {
    return {
      type: 'and',
      operands: andClauses.map((clause) => parseExpression(clause)),
    };
  }

  return parseCondition(expr);
}

function evaluateExpression(item, expr) {
  if (expr.type === 'condition') {
    return evaluateCondition(item, expr);
  }
  if (expr.type === 'and') {
    return expr.operands.every((operand) => evaluateExpression(item, operand));
  }
  if (expr.type === 'or') {
    return expr.operands.some((operand) => evaluateExpression(item, operand));
  }
  return false;
}

function buildPredicate(expression) {
  const ast = parseExpression(expression);

  return (item) => evaluateExpression(item, ast);
}

export function parsePrimaryKeyRules(ruleText) {
  const lines = String(ruleText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const rules = [];
  let defaultKey = '';

  lines.forEach((line, index) => {
    const lowerLine = line.toLowerCase();
    if (lowerLine.startsWith('default ')) {
      defaultKey = line.slice(8).trim();
      return;
    }

    const match = line.match(/^if\s+(.+)\s+then\s+([\w.\-]+)$/i);
    if (!match) {
      throw new Error(`Invalid primary key rule on line ${index + 1}: ${line}`);
    }

    const [, condition, keyField] = match;
    rules.push({
      predicate: buildPredicate(condition),
      keyField: keyField.trim(),
    });
  });

  return { rules, defaultKey };
}
