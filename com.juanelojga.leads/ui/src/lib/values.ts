import type { Column, Cell, DataType } from './api';
export const types: Record<DataType, string> = {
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
export const kind = (column: Column) =>
  column.builtin === 'domain' ? 'text' : column.type === 'link' ? 'url' : column.type;
export function fieldOptions(c: Column) {
  if (c.type === 'choice')
    return [{ label: 'Empty', value: '' }, ...options(c.settings.choices ?? [])];
  return undefined;
}
export function hint(c: Column) {
  if (c.builtin === 'domain') return 'Enter a domain like example.com.';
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
export function display(c: Cell | undefined, type?: DataType) {
  if (type === 'checkbox' && c?.value) return c.value === 'true' ? 'True' : 'False';
  return c?.value ?? '';
}
