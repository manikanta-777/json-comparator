export const DEFAULT_PRIMARY_KEY_RULES = `if tileType == "dataset" then id
if datatype == "solution" then keyMarketplaceId
default id`;

export const PRIMARY_KEY_RULES_PLACEHOLDER =
  'if tileType == "dataset" then id\nif datatype == "solution" then keyMarketplaceId\ndefault id';

export const SAMPLE_PRIMARY_KEY_RULES = [
  {
    title: 'Rule 1 - Simple',
    rule: 'if user.type == "admin" then user.id',
  },
  {
    title: 'Rule 2 - Medium',
    rule: 'if department == "sales" then user.employee.employeeId',
  },
  {
    title: 'Rule 3 - Complex',
    rule: 'if (account.status == "active" and (account.region == "us" or account.region == "eu")) then metadata.accountId',
  },
  {
    title: 'Default rule',
    rule: 'default id',
  },
];

export const OBJECT_DIFF_TABS = [
  { key: 'all', label: 'All' },
  { key: 'unchanged', label: 'No differences' },
  { key: 'changed', label: 'Changed' },
  { key: 'added', label: 'Added' },
  { key: 'removed', label: 'Removed' },
];

export const IGNORE_LEFT_MISSING_RIGHT_NULL_DEFAULT = false;
