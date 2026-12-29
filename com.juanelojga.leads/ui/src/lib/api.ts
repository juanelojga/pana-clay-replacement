// The only file that knows handler names. Components and stores call this, never the SDK.
import type { Result, TrickSdk } from './sdk';

export class HandlerError extends Error {}
export type Kind = 'companies' | 'people';
export type RunSummary = {
  id: number;
  kind: 'company_search' | 'column' | 'find_people' | 'work_email';
  state: 'running' | 'stopped' | 'paused' | 'finished';
  done: number;
  candidates?: number;
  confirmed?: number;
  total: number;
};
export type Run = RunSummary & {
  column_id: number | null;
  row_ids?: number[];
  resume_revision?: string;
  start_revision?: string;
  column_name: string;
  description: string;
  scope: string;
  failed: number;
  left: number;
  stalled: boolean;
  started_by: string;
  created_at: string;
  finished_at: string | null;
  max_cost: number;
  real_cost: number;
  paused_reason?: 'token' | 'balance' | 'budget' | 'treg' | null;
  checks?: number;
  lookups?: number;
  reserved?: number;
  resume_cost?: number;
  resume_plan?: { research: boolean; lookup: boolean; budget_left: number | null };
  limit_issue?: string;
  cost_warning?: string;
  /** Why paid companies from treg were not saved. */
  unsaved_note?: string;
  mock?: boolean;
};
export type LeadTable = {
  company_table_id?: number | null;
  people_table_id?: number | null;
  id: number;
  name: string;
  kind: Kind;
  rows: number;
  created_at: string;
};
export type Summary = LeadTable & {
  approved?: number;
  columns: number;
  last_run: (RunSummary & { at: string }) | null;
};
export type DataType = 'text' | 'number' | 'link' | 'email' | 'date' | 'choice' | 'checkbox';
export type Answer = 'text' | 'number' | 'yes_no' | 'choice';
export type ColumnType = DataType | 'ai' | 'fit_score' | 'find_people' | 'work_email';
export type Column = {
  id: number;
  name: string;
  type: ColumnType;
  settings: {
    question?: string;
    answer?: Answer;
    choices?: string[];
    ideal_customer?: string;
    try_treg?: boolean;
    titles?: string[];
    max_people?: number;
  };
  only_run_if: '' | Filter;
  builtin: 'name' | 'domain' | 'role' | 'company' | 'profile_link' | '';
  draft: boolean;
  hidden: boolean;
  position: number;
};
export type EmailStatus = 'verified' | 'risky' | 'probable' | 'not_found';
export type Cell = {
  company_match?: 'candidate' | 'confirmed';
  search_run?: number | null;
  checks?: { criterion: string; met: boolean; evidence: string; source: string }[];
  provider?: string;
  cost?: number;
  email_status?: EmailStatus | null;
  candidates?: { email: string; source: string; published: boolean }[];
  value: string;
  state: 'empty' | 'queued' | 'working' | 'checking' | 'paused' | 'done' | 'not_found' | 'failed';
  source: string;
  note: string;
  by_hand: boolean;
  date: string;
};
export type Approval = 'pending' | 'approved' | 'rejected';
export type DecisionEntry = {
  action: 'approved' | 'rejected' | 'undone' | 'reset_by_edit' | 'reset_by_do_not_contact';
  by: string;
  at: string;
};
type RowRef = {
  approval?: Approval;
  decided_by?: string | null;
  decided_at?: string | null;
  blocked?: boolean;
  company?: { row_id: number | null; name: string };
  id: number;
  revision: string;
};
export type LeadRow = RowRef & { cells: Record<number, Cell | undefined> };
export type RowDetail = RowRef & {
  decisions?: DecisionEntry[];
  has_address?: boolean;
  deletion?: {
    rows: number;
    shared_rows: number;
    blocked_rows: number;
    pending: number;
    company_lookups: number;
    revision: string;
  };
  table_id: number;
  cells: (Cell & { column_id: number; name: string; type: Column['type'] })[];
};
export type Filter = { column_id: number; op: string; value: string };
export type Mapping =
  { column_id: number } | { new: { name: string; type: DataType } } | { skip: true };
export type Counts = { reason: string; count: number }[];
export type ImportResult = Result & { imported: number; skipped: Counts; dropped_values: number };
export type ListTablesReply = Result & { items: Summary[] };
export type GetTableReply = Result & {
  table: LeadTable & { created_by: string };
  columns: Column[];
};
export type ListRowsReply = Result & {
  items: LeadRow[];
  matching: number;
  previous?: number | null;
  following?: number | null;
  offset?: number;
  total: number;
  next?: number;
};
export type GetRowReply = Result & { row: RowDetail };
export type ImportPreviewReply = Result & {
  headers: string[];
  sample: string[][];
  rows: number;
  separator: string;
  suggested: Mapping[];
};
export type ListRunsReply = Result & {
  items: Run[];
  spending?: { month: string; spent: number; earlier: number; uncertain: number };
};

export type RunScope = 'test' | 'selected' | 'all';
export type RunInput = { column_id: number; scope: RunScope; row_ids: string; redo: boolean };
export type RunPreviewReply = Result & {
  reviewed_rows: string;
  rows: number;
  skipped: Counts;
  max_cost: number;
  budget_left: number | null;
  calls?: { checks: number; lookups: number };
  stored?: number;
  max_per_check?: number;
  max_per_lookup?: number;
  mock?: boolean;
  unpaid?: string;
};

export type Limits = {
  monthly_budget: number;
  max_per_run: number;
  max_per_check: number;
  max_per_lookup: number;
};
export type TregStatusReply = Result & {
  cost_warning?: string | null;
  connected: boolean;
  mock: boolean;
  balance: number | null;
  balance_at: string | null;
  month: string;
  spent: number;
  reserved: number;
  left: number | null;
  limits: Limits | null;
  problem: 'token' | 'unreachable' | null;
};

export type ContactEntry = {
  id: number;
  kind: 'domain' | 'email' | 'hash';
  value: string;
  reason: string;
  added_at: string;
  added_by: string;
};
export type ListDoNotContactReply = Result & { items: ContactEntry[]; next?: number };
export type AddedContacts = Result & {
  added: number;
  already_listed: number;
  invalid: string[];
  unapproved: number;
};
export type ExportScope = 'all' | 'approved';
export type ExportTableReply = Result & {
  columns: string[];
  rows: string[][];
  exported: number;
  left_out: number;
  next?: number;
  revision?: string;
};

// pana:types (npm run trick:add inserts reply types above this line)

/** A handler can fail two ways: the SDK throws (non-2xx), or it returns { ok: false }. */
export async function call<T extends Result>(request: Promise<T>): Promise<T> {
  const r = await request;
  if (r && r.ok === false) throw new HandlerError(r.error || 'Something went wrong');
  return r;
}

// The SDK encodes queries in a GET URL. Keep addresses and reasons in memory,
// even when finding 100 matches takes more than one server page.
const fold = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('ß', 'ss')
    .replaceAll('ς', 'σ');

export function createApi(trick: TrickSdk) {
  async function listDoNotContact(
    { search, before }: { search: string; before: string },
    current = () => true,
  ): Promise<ListDoNotContactReply> {
    const term = fold(search.trim());
    const items: ContactEntry[] = [];
    while (current()) {
      const page = await call(
        trick.query<ListDoNotContactReply>('list_do_not_contact', { search: '', before }),
      );
      if (!term) return page;
      for (const entry of page.items) {
        if (!fold(entry.value).includes(term) && !fold(entry.reason).includes(term)) continue;
        if (items.length === 100) return { ok: true, items, next: items[99].id };
        items.push(entry);
      }
      if (!page.next) break;
      before = String(page.next);
    }
    return { ok: true, items };
  }

  return {
    trickId: trick.id,
    listTables: () => call(trick.query<ListTablesReply>('list_tables')),
    tableCreated: (input: { name: string; kind: string }) =>
      call(trick.sendEvent<Result & { id: number }>('table_created', input)),
    getTable: (input: { id: number }) => call(trick.query<GetTableReply>('get_table', input)),
    tableRenamed: (input: { id: number; name: string }) =>
      call(trick.sendEvent<Result>('table_renamed', input)),
    tableRemoved: (input: { id: number }) => call(trick.sendEvent<Result>('table_removed', input)),
    columnAdded: (input: {
      table_id: number;
      name: string;
      type: string;
      settings: string;
      only_run_if: string;
    }) => call(trick.sendEvent<Result & { id: number; draft: boolean }>('column_added', input)),
    rowAdded: (input: { table_id: number; values: string }) =>
      call(trick.sendEvent<Result & { id: number }>('row_added', input)),
    listRows: (input: {
      table_id: number;
      search: string;
      filters: string;
      sort: string;
      direction: string;
      offset: number | `row:${number}`;
    }) => call(trick.query<ListRowsReply>('list_rows', input)),
    getRow: (input: { id: number }) => call(trick.query<GetRowReply>('get_row', input)),
    cellEdited: (input: { row_id: number; column_id: number; value: string }) =>
      call(trick.sendEvent<Result>('cell_edited', input)),
    rowsRemoved: (input: { table_id: number; row_ids: string }) =>
      call(trick.sendEvent<Result & { removed: number }>('rows_removed', input)),
    columnChanged: (input: { id: number; name: string; settings: string; only_run_if: string }) =>
      call(trick.sendEvent<Result>('column_changed', input)),
    columnMoved: (input: { id: number; position: number }) =>
      call(trick.sendEvent<Result>('column_moved', input)),
    columnHidden: (input: { id: number; hidden: boolean }) =>
      call(trick.sendEvent<Result>('column_hidden', input)),
    columnRemoved: (input: { id: number }) =>
      call(trick.sendEvent<Result>('column_removed', input)),
    importStarted: (input: { table_id: number }) =>
      call(trick.sendEvent<Result & { import_id: number }>('import_started', input)),
    importChunkAdded: (input: { import_id: number; position: number; text: string }) =>
      call(trick.sendEvent<Result>('import_chunk_added', input)),
    importPreview: (input: { import_id: number }) =>
      call(trick.query<ImportPreviewReply>('import_preview', input)),
    importFinished: (input: { import_id: number; mapping: string; dedupe_by: string }) =>
      call(trick.sendEvent<ImportResult>('import_finished', input)),
    companySearchStarted: (input: {
      table_id: number;
      description: string;
      max_rows: number;
      try_treg: boolean;
      expected_cost: number;
    }) => call(trick.sendEvent<Result & { run_id: number }>('company_search_started', input)),
    listRuns: (input: { table_id: number }) => call(trick.query<ListRunsReply>('list_runs', input)),
    runStopped: (input: { id: number }) =>
      call(trick.sendEvent<Result & { left: number }>('run_stopped', input)),
    runResumed: async ({ id, review }: { id: number; review?: Run }) => {
      // The shipped run_resumed event only takes a numeric id. For a column the
      // existing run_started fields also carry the approval back to the same queue.
      if (review?.column_id) {
        const result = await call(
          trick.sendEvent<Result & { run_id: number; rows: number }>('run_started', {
            column_id: review.column_id,
            scope: review.scope,
            row_ids: JSON.stringify({ resume: id, revision: review.resume_revision }),
            redo: false,
            expected_rows: review.left,
            expected_cost: review.resume_cost ?? 0,
          }),
        );
        return { ok: true, left: result.rows };
      }
      return call(trick.sendEvent<Result & { left: number }>('run_resumed', { id }));
    },
    columnSaved: (input: { id: number }) => call(trick.sendEvent<Result>('column_saved', input)),
    runPreview: (input: RunInput) =>
      call(
        trick.query<RunPreviewReply>('run_preview', {
          ...input,
          row_ids: JSON.stringify({ ids: JSON.parse(input.row_ids) as number[] }),
        }),
      ),
    runStarted: (input: RunInput & { expected_rows: number; expected_cost: number }) =>
      call(trick.sendEvent<Result & { run_id: number; rows: number }>('run_started', input)),
    tableDuplicated: (input: { id: number; name: string }) =>
      call(trick.sendEvent<Result & { id: number }>('table_duplicated', input)),
    tregStatus: () => call(trick.query<TregStatusReply>('treg_status')),
    tregConnected: (input: { token: string }) =>
      call(trick.sendEvent<Result & { balance: number }>('treg_connected', input)),
    tregLimitsSet: (input: Limits) => call(trick.sendEvent<Result>('treg_limits_set', input)),
    tregDisconnected: () => call(trick.sendEvent<Result & { paused: number }>('treg_disconnected')),
    personRejected: (input: { revision: string; row_id: number }) =>
      call(trick.sendEvent<Result>('person_rejected', input)),
    decisionUndone: (input: { revision: string; row_id: number }) =>
      call(trick.sendEvent<Result>('decision_undone', input)),
    listDoNotContact,
    doNotContactAdded: (input: { entries: string; reason: string }) =>
      call(trick.sendEvent<AddedContacts>('do_not_contact_added', input)),
    doNotContactRemoved: (input: { id: number }) =>
      call(trick.sendEvent<Result>('do_not_contact_removed', input)),
    personDeleted: (input: { revision: string; row_id: number }) =>
      call(
        trick.sendEvent<Result & { removed: number; blocked: boolean }>('person_deleted', input),
      ),
    personApproved: (input: { revision: string; row_id: number; accept_risk: boolean }) =>
      call(trick.sendEvent<Result>('person_approved', input)),
    peopleApproved: (input: { table_id: number; row_ids: string }) =>
      call(
        trick.sendEvent<Result & { approved: number; left_out: Counts }>('people_approved', input),
      ),
    exportTable: (input: { table_id: string; scope: ExportScope; offset: string }) =>
      call(trick.query<ExportTableReply>('export_table', input)),
    // pana:api (npm run trick:add inserts methods above this line)
  };
}

export type Api = ReturnType<typeof createApi>;
