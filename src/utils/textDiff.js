import { formatValue } from './formatValue';

function pushSegment(segments, text, equal) {
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last && last.equal === equal) {
    last.text = text + last.text;
  } else {
    segments.push({ text, equal });
  }
}

function backtrackDiff(left, right, dp) {
  const leftSegments = [];
  const rightSegments = [];
  let i = left.length;
  let j = right.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && left[i - 1] === right[j - 1]) {
      pushSegment(leftSegments, left[i - 1], true);
      pushSegment(rightSegments, right[j - 1], true);
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      pushSegment(rightSegments, right[j - 1], false);
      j -= 1;
    } else {
      pushSegment(leftSegments, left[i - 1], false);
      i -= 1;
    }
  }

  leftSegments.reverse();
  rightSegments.reverse();

  return { leftSegments, rightSegments };
}

function buildLcsTable(left, right) {
  const dp = Array.from({ length: left.length + 1 }, () => Array(right.length + 1).fill(0));

  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      if (left[i - 1] === right[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp;
}

export function toDisplayString(value) {
  if (value === undefined) return '«missing»';
  if (typeof value === 'string') return value;
  return JSON.stringify(value, null, 2);
}

export function getTextDiffSegments(leftValue, rightValue) {
  if (leftValue === undefined || rightValue === undefined) {
    return {
      leftSegments: [{ text: toDisplayString(leftValue), equal: true }],
      rightSegments: [{ text: toDisplayString(rightValue), equal: true }],
    };
  }

  const left = toDisplayString(leftValue);
  const right = toDisplayString(rightValue);

  if (left === right) {
    return {
      leftSegments: [{ text: left, equal: true }],
      rightSegments: [{ text: right, equal: true }],
    };
  }

  const dp = buildLcsTable(left, right);
  return backtrackDiff(left, right, dp);
}

export function buildHighlightedColumnPair(leftValue, rightValue, label = '') {
  const { leftSegments, rightSegments } = getTextDiffSegments(leftValue, rightValue);

  return {
    label,
    left: toDisplayString(leftValue),
    right: toDisplayString(rightValue),
    leftSegments,
    rightSegments,
  };
}

export function formatDiffValues(leftValue, rightValue) {
  return {
    leftText: formatValue(leftValue),
    rightText: formatValue(rightValue),
    ...getTextDiffSegments(leftValue, rightValue),
  };
}