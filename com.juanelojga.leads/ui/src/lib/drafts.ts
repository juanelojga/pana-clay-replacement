import type {
  Filter,
  Column,
  ColumnType,
  Answer,
  Kind,
  RunScope,
  ImportPreviewReply,
  Mapping,
  ImportResult,
} from './api';

import { isResearch } from './values';

export type Method = 'Find companies' | 'Import CSV' | 'Paste rows' | 'Start empty';
const importDraft = () => ({
  text: '',
  sent: '',
  importId: 0,
  preview: null as ImportPreviewReply | null,
  targets: [] as Column[],
  mapping: [] as Mapping[],
  dedupe: '',
});
export const newDraft = () => ({
  method: 'Start empty' as Method,
  name: '',
  kind: 'companies' as Kind,
  description: '',
  maximum: '5',
  tryTreg: false,
  tableId: 0,
  csv: { ...importDraft(), files: [] as File[], reading: false, error: '' },
  paste: importDraft(),
  result: null as ImportResult | null,
  checkRun: false,
  startError: '',
  previousRun: 0,
});
export const maxImportBytes = 5 * 1024 * 1024;

/** Only a new selection or removal supersedes a read. Back keeps the same draft. */
export async function selectFiles(csv: ReturnType<typeof newDraft>['csv'], files: File[]) {
  // FileInput mutates its own list when a chip is removed.
  csv.files = [...files];
  const selection = csv.files;
  csv.reading = false;
  csv.error = '';
  csv.text = '';
  csv.preview = null;
  csv.importId = 0;
  if (!selection.length) return;
  if (selection.length > 1) {
    csv.error = 'Choose one CSV file. Remove the other files to continue.';
    return;
  }
  const file = selection[0];
  if (file.size > maxImportBytes) {
    csv.error = 'This file is too large to import.';
    return;
  }
  csv.reading = true;
  try {
    const bytes = await file.arrayBuffer();
    if (csv.files === selection) csv.text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    if (csv.files === selection) csv.error = 'Could not read this file. Choose a UTF-8 CSV.';
  } finally {
    if (csv.files === selection) csv.reading = false;
  }
}

export const columnKey = (table: number, column?: number) => table + '-' + (column ?? 'new');
function columnValues(c?: Column) {
  const rule = c?.only_run_if || undefined;
  return {
    name: c?.name ?? '',
    type: c?.type ?? ('text' as ColumnType),
    instructions: c?.settings.instructions ?? '',
    maxWords: String(c?.settings.max_words ?? 100),
    formula: c?.settings.formula ?? '',
    question: c?.settings.question ?? '',
    answer: c?.settings.answer ?? ('text' as Answer),
    choices: c?.settings.choices?.join('\n') ?? '',
    typed: '',
    ideal: c?.settings.ideal_customer ?? '',
    titles: c?.settings.titles?.join('\n') ?? '',
    nextTitle: '',
    maximum: String(c?.settings.max_people ?? 1),
    tryTreg: c?.settings.try_treg ?? false,
    condition: rule ? ('column_id' in rule ? String(rule.column_id) : 'approved') : '',
    op: rule && 'column_id' in rule ? rule.op : 'is',
    value: rule?.value ?? '',
  };
}
type ColumnValues = ReturnType<typeof columnValues>;
// The answer type and its choices must move together, as must all parts of a condition.
const groups = {
  'Column name': ({ name }: ColumnValues) => ({ name }),
  'Job titles': ({ titles, nextTitle }: ColumnValues) => ({ titles, nextTitle }),
  'People per company': ({ maximum }: ColumnValues) => ({ maximum }),
  'Try treg': ({ tryTreg }: ColumnValues) => ({ tryTreg }),
  Instructions: ({ instructions }: ColumnValues) => ({ instructions }),
  'Maximum words': ({ maxWords }: ColumnValues) => ({ maxWords }),
  Formula: ({ formula }: ColumnValues) => ({ formula }),
  Question: ({ question }: ColumnValues) => ({ question }),
  'Ideal customer': ({ ideal }: ColumnValues) => ({ ideal }),
  Answer: ({ answer, choices, typed }: ColumnValues) => ({ answer, choices, typed }),
  'Only run if': ({ condition, op, value }: ColumnValues) => ({ condition, op, value }),
};
type Group = keyof typeof groups;
export function columnDraft(c?: Column) {
  return {
    ...columnValues(c),
    base: columnValues(c),
    conflicts: [] as Group[],
    redo: false,
  };
}
export type ColumnDraft = ReturnType<typeof columnDraft>;

export function acknowledgeColumn(draft: ColumnDraft) {
  for (const fields of Object.values(groups)) Object.assign(draft.base, fields(draft));
  draft.conflicts = [];
}

function useSaved(draft: ColumnDraft, group: Group) {
  Object.assign(draft, groups[group](draft.base));
}

export function refreshColumn(draft: ColumnDraft, column: Column) {
  const latest = columnValues(column);
  for (const group of Object.keys(groups) as Group[]) {
    const fields = groups[group];
    const before = JSON.stringify(fields(draft.base));
    const incoming = JSON.stringify(fields(latest));
    if (incoming === before) continue;
    const local = JSON.stringify(fields(draft));
    Object.assign(draft.base, fields(latest));
    draft.conflicts = draft.conflicts.filter((g) => g !== group);
    if (local === before) useSaved(draft, group);
    else if (local !== incoming) draft.conflicts.push(group);
  }
}

export function resolveColumn(draft: ColumnDraft, useChat: boolean) {
  if (useChat) for (const group of draft.conflicts) useSaved(draft, group);
  draft.conflicts = [];
}

export function chatValue(draft: ColumnDraft, group: Group, columns: Column[]) {
  const saved = draft.base;
  if (group === 'Only run if') {
    if (saved.condition === 'approved') return 'Approval is Approved';
    if (!saved.condition) return 'No condition';
    const name = columns.find((c) => String(c.id) === saved.condition)?.name;
    return [name, saved.op.replaceAll('_', ' '), saved.value].join(' ');
  }
  if (group === 'Try treg') return saved.tryTreg ? 'On' : 'Off';
  if (group === 'Answer')
    return (
      saved.choices.split('\n').filter(Boolean).join(', ') || saved.answer.replace('_', ' or ')
    );
  return Object.values(groups[group](saved)).join(' ');
}

export type Drafts = {
  runs: Record<number, { selected: string; scope: RunScope; redo: boolean }>;
  filters: Record<number, { filters: Filter[]; sort: string; direction: string }>;
  create: Record<number, ReturnType<typeof newDraft>>;
  columns: Record<string, ReturnType<typeof columnDraft>>;
  rows: Record<number, Record<number, string>>;
  edits: Record<number, { table: number; column: number; value: string }>;
  names: Record<string, string>;
};

/** Prune only drafts that no longer belong to a visible table. */
export function retainDrafts(drafts: Drafts, visible: ReadonlySet<number>, canCreate: boolean) {
  for (const group of [drafts.rows, drafts.runs, drafts.filters, drafts.create]) {
    for (const key of Object.keys(group)) {
      const table = Number(key);
      if (!visible.has(table) && !(table === 0 && canCreate)) delete group[table];
    }
  }
  for (const [id, edit] of Object.entries(drafts.edits))
    if (!visible.has(edit.table)) delete drafts.edits[Number(id)];
  for (const key of Object.keys(drafts.columns))
    if (!visible.has(Number(key.split('-')[0]))) delete drafts.columns[key];
  for (const key of Object.keys(drafts.names))
    if (!visible.has(Number(key.split('-').at(-1)))) delete drafts.names[key];
}

function tokens(lines: string, unfinished = '') {
  const values = lines
    .split('\n')
    .map((value) => value.trim())
    .filter(Boolean);
  const typed = unfinished.trim();
  if (typed && !values.includes(typed)) values.push(typed);
  return values;
}

export function columnFields(draft: ColumnDraft) {
  const choices = tokens(draft.choices, draft.type === 'ai' ? draft.typed : '');
  let settings: Column['settings'] = {};
  if (draft.type === 'ai') {
    settings = {
      question: draft.question,
      answer: draft.answer,
      choices: draft.answer === 'choice' ? choices : [],
    };
  } else if (draft.type === 'formula') settings = { formula: draft.formula };
  else if (draft.type === 'message_draft')
    settings = { instructions: draft.instructions, max_words: Number(draft.maxWords) };
  else if (draft.type === 'fit_score') settings = { ideal_customer: draft.ideal };
  else if (draft.type === 'choice') settings = { choices };
  else if (draft.type === 'work_email') settings = { try_treg: draft.tryTreg };
  else if (draft.type === 'find_people') {
    const titles = tokens(draft.titles, draft.nextTitle);
    settings = { titles, max_people: Number(draft.maximum), try_treg: draft.tryTreg };
  }
  const rule =
    draft.type === 'message_draft' && draft.condition === 'approved'
      ? JSON.stringify({ op: 'approval_is', value: 'approved' })
      : isResearch(draft.type) && draft.condition && draft.condition !== 'approved'
        ? JSON.stringify({
            column_id: Number(draft.condition),
            op: draft.op,
            value: draft.op.endsWith('empty') ? '' : draft.value,
          })
        : '';
  return { name: draft.name, settings: JSON.stringify(settings), only_run_if: rule };
}
