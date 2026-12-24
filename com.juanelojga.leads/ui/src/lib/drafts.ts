import type {
  Filter,
  Column,
  DataType,
  Kind,
  ImportPreviewReply,
  Mapping,
  ImportResult,
} from './api';

export type Method = 'Find companies' | 'Import CSV' | 'Paste rows' | 'Start empty';
export const newDraft = () => ({
  method: 'Start empty' as Method,
  name: '',
  kind: 'companies' as Kind,
  description: '',
  maximum: '5',
  fileName: '',
  text: '',
  sent: '',
  importId: 0,
  tableId: 0,
  preview: null as ImportPreviewReply | null,
  targets: [] as Column[],
  mapping: [] as Mapping[],
  dedupe: '',
  result: null as ImportResult | null,
  checkRun: false,
  startError: '',
  previousRun: 0,
});
export const columnDraft = () => ({ name: '', type: 'text' as DataType, choices: '' });
export type Drafts = {
  filters: Record<number, { filters: Filter[]; sort: string; direction: string }>;
  create: Record<number, ReturnType<typeof newDraft>>;
  columns: Record<string, ReturnType<typeof columnDraft>>;
  rows: Record<number, Record<number, string>>;
  edits: Record<number, { column: number; value: string }>;
  names: Record<string, string>;
};
