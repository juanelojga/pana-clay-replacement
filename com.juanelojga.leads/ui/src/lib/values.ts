import type { Column, Cell, ColumnType, LeadRow, RunSummary } from './api';

export function messageInProgress(cell?: Cell) {
  return !!cell && ['queued', 'working', 'paused'].includes(cell.state);
}

export function progressText(run: RunSummary) {
  if (run.confirmed !== undefined && run.candidates !== undefined) {
    return (
      run.confirmed +
      ' of ' +
      run.total +
      ' confirmed · ' +
      run.candidates +
      (run.candidates === 1 ? ' candidate' : ' candidates')
    );
  }
  return (
    run.done +
    ' of ' +
    run.total +
    (run.kind === 'company_search' && run.state === 'finished' ? ' saved' : ' done')
  );
}

export const approvals = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };
const times = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
export const when = (stamp: string) => times.format(new Date(stamp));

export const emails = {
  verified: 'Verified',
  risky: 'Risky',
  probable: 'Probable',
  not_found: 'Not found',
  never: 'Never searched',
  missing: 'Not found or never searched',
};
export const emailFilters = Object.entries(emails).map(([value, label]) => ({ value, label }));
export const rowName = (row: LeadRow, name: Column) => row.cells[name.id]?.value || 'Row ' + row.id;

export const types: Record<ColumnType, string> = {
  formula: 'Formula',
  message_draft: 'Message draft',
  ai: 'AI',
  find_people: 'Find people',
  work_email: 'Work email',
  fit_score: 'Fit score',
  text: 'Text',
  number: 'Number',
  link: 'Link',
  email: 'Email',
  date: 'Date',
  choice: 'Choice',
  checkbox: 'Checkbox',
};
export const options = (values: string[]) => values.map((value) => ({ value, label: value }));
export const typeOptions = Object.entries(types).map(([value, label]) => ({ value, label }));
export const isResearch = (type: ColumnType) =>
  type === 'message_draft' ||
  type === 'ai' ||
  type === 'fit_score' ||
  type === 'find_people' ||
  type === 'work_email';
export const isData = (c: Column) => c.type !== 'formula' && !isResearch(c.type);
export function kind(column: Column) {
  if (column.type === 'message_draft') return 'textarea';
  if (column.type === 'work_email') return 'email';
  if (column.type === 'ai') return column.settings.answer === 'number' ? 'number' : 'textarea';
  if (column.type === 'fit_score' || column.builtin === 'domain') return 'text';
  return column.type === 'link' ? 'url' : column.type;
}
export const conditions = ['is', 'is_not', 'is_empty', 'is_not_empty', 'greater_than', 'less_than'];
export const operators = (keys: string[]) =>
  keys.map((value) => ({ value, label: value.replaceAll('_', ' ') }));
export function fieldOptions(c: Column) {
  const empty = { label: 'Empty', value: '' };
  if (c.type === 'fit_score') return [empty, ...options(['Fit', 'Maybe', 'No fit'])];
  if (c.settings.answer === 'yes_no') return [empty, ...options(['Yes', 'No'])];
  if (c.type === 'choice' || c.settings.answer === 'choice')
    return [empty, ...options(c.settings.choices ?? [])];
  return undefined;
}
export function hint(c: Column) {
  if (c.type === 'message_draft')
    return (
      'Up to ' +
      c.settings.max_words +
      ' words. Changing the message returns this person to Pending and clears the earlier citations. Runs keep your wording.'
    );
  if (c.type === 'work_email')
    return 'A typed address is Probable. Runs skip it until you clear it.';
  if (isResearch(c.type))
    return 'Runs skip values changed by hand. Clear this value to include it again.';
  if (c.builtin === 'domain')
    return 'Enter example.com or https://example.com/about. Only the domain is saved.';
  if (c.type === 'date') return 'Use YYYY-MM-DD.';
  if (c.type === 'link') return 'Use a domain or an HTTP or HTTPS link.';
  return '';
}
export const link = (value: string) => (/^https?:\/\//i.test(value) ? value : '');
const dates = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
export function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dates.format(date);
}
export function display(c: Cell | undefined, type?: ColumnType) {
  if (type === 'find_people' && c?.value)
    return c.value + (c.value === '1' ? ' person' : ' people');
  if (type === 'checkbox' && c?.value) return c.value === 'true' ? 'True' : 'False';
  return c?.value ?? '';
}

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
export const money = (amount: number) => dollars.format(amount);
