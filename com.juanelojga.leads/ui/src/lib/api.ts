// The only file that knows handler names. Components and stores call this, never the SDK.
import type { Result, TrickSdk } from './sdk';

export class HandlerError extends Error {}
export type TableRole = 'owner' | 'editor' | 'viewer';
export type GrantRole = Exclude<TableRole, 'owner'>;
export type Identity = { role: 'owner' | 'teammate'; email: string };
export type Pricing = {
  connected: boolean;
  mock: boolean;
  left: number | null;
  limits: Pick<Limits, 'max_per_lookup'> | null;
  problem?: 'token' | 'unreachable' | null;
};
export const privateTable = "You don't have access to that table.";
export const viewerOnly =
  'You can view this table but not change it. Ask the owner for Editor access.';
export const ownerOnly = 'Only the owner can do that.';
export type Kind = 'companies' | 'people';
export type RunSummary = {
  id: number;
  kind: 'company_search' | 'column' | 'find_people' | 'work_email' | 'message_draft';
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
  worker: string;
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
  role: TableRole;
  created_by: string;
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
export type ColumnType =
  DataType | 'formula' | 'ai' | 'fit_score' | 'find_people' | 'work_email' | 'message_draft';
export type Column = {
  id: number;
  name: string;
  type: ColumnType;
  settings: {
    formula?: string;
    instructions?: string;
    max_words?: number;
    question?: string;
    answer?: Answer;
    choices?: string[];
    ideal_customer?: string;
    try_treg?: boolean;
    titles?: string[];
    max_people?: number;
  };
  only_run_if: '' | Filter | { op: 'approval_is'; value: 'approved' };
  builtin: 'name' | 'domain' | 'role' | 'company' | 'profile_link' | '';
  draft: boolean;
  hidden: boolean;
  position: number;
};
export type EmailStatus = 'verified' | 'risky' | 'probable' | 'not_found';
export type Cell = {
  facts_used?: { id: string; column: string; value: string; date: string; source: string }[];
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
  changed?: 'message';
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
export type ListTablesReply = Result & {
  items: Summary[];
  me: Identity;
  can_create: boolean;
  pricing?: Pricing;
};
export type GetTableReply = Result & {
  table: LeadTable;
  pricing?: Pricing;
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
type CompanySearchReply = Result & { run_id: number };
type RunStart = RunInput & { expected_rows: number; expected_cost: number };
type RunStartReply = Result & { run_id: number; rows: number };
type ResumeReply = Result & { left: number };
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

export type FormulaPreviewReply = Result & {
  items: { row_id: number; name: string; result: string; error: string }[];
};

export type Grant = { email: string; role: GrantRole; seen: boolean };
export type AccessTable = { id: number; name: string; created_by: string; people: Grant[] };
export type ListAccessReply = Result & {
  tables: AccessTable[];
  teammates: { email: string; last_seen: string; permission: 'write' | 'read' }[];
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
  // Events and queries (including previews and exports) must retire a revoked view.
  let accessChanged: ((why: string, shareGone?: boolean) => void) | undefined;
  async function request<T extends Result>(pending: Promise<T>): Promise<T> {
    try {
      return await call(pending);
    } catch (error) {
      if (
        error instanceof HandlerError &&
        [privateTable, viewerOnly, ownerOnly].includes(error.message)
      )
        accessChanged?.(error.message);
      if (
        error instanceof Error &&
        /\b410\b/.test(error.message) &&
        !(error instanceof HandlerError)
      )
        accessChanged?.(privateTable, true);
      throw error;
    }
  }
  async function listDoNotContact(
    { search, before }: { search: string; before: string },
    current = () => true,
  ): Promise<ListDoNotContactReply> {
    const term = fold(search.trim());
    const items: ContactEntry[] = [];
    while (current()) {
      const page = await request(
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

  // Use the table role even on a direct link where list_tables never ran.
  // The role selects the notification route. The host supplies the caller.
  function startColumn(input: Omit<RunStart, 'scope'> & { scope: string }, role: TableRole) {
    return request(
      role === 'editor'
        ? trick.sendEvent<RunStartReply>('guest_run_started', input)
        : trick.sendEvent<RunStartReply>('run_started', input),
    );
  }
  return {
    trickId: trick.id,
    watchAccess(listener: (why: string, shareGone?: boolean) => void) {
      accessChanged = listener;
      return () => {
        if (accessChanged === listener) accessChanged = undefined;
      };
    },
    listTables: () => request(trick.query<ListTablesReply>('list_tables')),
    tableCreated: (input: { name: string; kind: string }) =>
      request(trick.sendEvent<Result & { id: number }>('table_created', input)),
    getTable: (input: { id: number }) => request(trick.query<GetTableReply>('get_table', input)),
    tableRenamed: (input: { id: number; name: string }) =>
      request(trick.sendEvent<Result>('table_renamed', input)),
    tableRemoved: (input: { id: number }) =>
      request(trick.sendEvent<Result>('table_removed', input)),
    columnAdded: (input: {
      table_id: number;
      name: string;
      type: string;
      settings: string;
      only_run_if: string;
    }) => request(trick.sendEvent<Result & { id: number; draft: boolean }>('column_added', input)),
    rowAdded: (input: { table_id: number; values: string }) =>
      request(trick.sendEvent<Result & { id: number }>('row_added', input)),
    listRows: (input: {
      table_id: number;
      search: string;
      filters: string;
      sort: string;
      direction: string;
      offset: number | `row:${number}`;
    }) => request(trick.query<ListRowsReply>('list_rows', input)),
    getRow: (input: { id: number }) => request(trick.query<GetRowReply>('get_row', input)),
    cellEdited: (input: { row_id: number; column_id: number; value: string }) =>
      request(trick.sendEvent<Result>('cell_edited', input)),
    rowsRemoved: (input: { table_id: number; row_ids: string }) =>
      request(trick.sendEvent<Result & { removed: number }>('rows_removed', input)),
    columnChanged: (input: { id: number; name: string; settings: string; only_run_if: string }) =>
      request(trick.sendEvent<Result>('column_changed', input)),
    columnMoved: (input: { id: number; position: number }) =>
      request(trick.sendEvent<Result>('column_moved', input)),
    columnHidden: (input: { id: number; hidden: boolean }) =>
      request(trick.sendEvent<Result>('column_hidden', input)),
    columnRemoved: (input: { id: number }) =>
      request(trick.sendEvent<Result>('column_removed', input)),
    importStarted: (input: { table_id: number }) =>
      request(trick.sendEvent<Result & { import_id: number }>('import_started', input)),
    importChunkAdded: (input: { import_id: number; position: number; text: string }) =>
      request(trick.sendEvent<Result>('import_chunk_added', input)),
    importPreview: (input: { import_id: number }) =>
      request(trick.query<ImportPreviewReply>('import_preview', input)),
    importFinished: (input: { import_id: number; mapping: string; dedupe_by: string }) =>
      request(trick.sendEvent<ImportResult>('import_finished', input)),
    companySearchStarted: (
      input: {
        table_id: number;
        description: string;
        max_rows: number;
        try_treg: boolean;
        expected_cost: number;
      },
      role: Identity['role'] = 'owner',
    ) =>
      request(
        role === 'teammate'
          ? trick.sendEvent<CompanySearchReply>('guest_company_search_started', input)
          : trick.sendEvent<CompanySearchReply>('company_search_started', input),
      ),
    listRuns: (input: { table_id: number }) =>
      request(trick.query<ListRunsReply>('list_runs', input)),
    runStopped: (input: { id: number }) =>
      request(trick.sendEvent<Result & { left: number }>('run_stopped', input)),
    runResumed: async ({ id, review }: { id: number; review?: Run }, role: TableRole = 'owner') => {
      // The shipped run_resumed event only takes a numeric id. For a column the
      // existing run_started fields also carry the approval back to the same queue.
      if (review?.column_id) {
        const result = await startColumn(
          {
            column_id: review.column_id,
            scope: review.scope,
            row_ids: JSON.stringify({ resume: id, revision: review.resume_revision }),
            redo: false,
            expected_rows: review.left,
            expected_cost: review.resume_cost ?? 0,
          },
          role,
        );
        return { ok: true, left: result.rows };
      }
      return request(
        role === 'editor'
          ? trick.sendEvent<ResumeReply>('guest_run_resumed', { id })
          : trick.sendEvent<ResumeReply>('run_resumed', { id }),
      );
    },
    columnSaved: (input: { id: number }) => request(trick.sendEvent<Result>('column_saved', input)),
    runPreview: (input: RunInput) =>
      request(
        trick.query<RunPreviewReply>('run_preview', {
          ...input,
          row_ids: JSON.stringify({ ids: JSON.parse(input.row_ids) as number[] }),
        }),
      ),
    runStarted: (input: RunStart, role: TableRole = 'owner') => startColumn(input, role),
    tableDuplicated: (input: { id: number; name: string }) =>
      request(trick.sendEvent<Result & { id: number }>('table_duplicated', input)),
    tregStatus: () => request(trick.query<TregStatusReply>('treg_status')),
    tregConnected: (input: { token: string }) =>
      request(trick.sendEvent<Result & { balance: number }>('treg_connected', input)),
    tregLimitsSet: (input: Limits) => request(trick.sendEvent<Result>('treg_limits_set', input)),
    tregDisconnected: () =>
      request(trick.sendEvent<Result & { paused: number }>('treg_disconnected')),
    personRejected: (input: { revision: string; row_id: number }) =>
      request(trick.sendEvent<Result>('person_rejected', input)),
    decisionUndone: (input: { revision: string; row_id: number }) =>
      request(trick.sendEvent<Result>('decision_undone', input)),
    listDoNotContact,
    doNotContactAdded: (input: { entries: string; reason: string }) =>
      request(trick.sendEvent<AddedContacts>('do_not_contact_added', input)),
    doNotContactRemoved: (input: { id: number }) =>
      request(trick.sendEvent<Result>('do_not_contact_removed', input)),
    personDeleted: (input: { revision: string; row_id: number }) =>
      request(
        trick.sendEvent<Result & { removed: number; blocked: boolean }>('person_deleted', input),
      ),
    personApproved: (input: { revision: string; row_id: number; accept_risk: boolean }) =>
      request(trick.sendEvent<Result>('person_approved', input)),
    peopleApproved: (input: { table_id: number; row_ids: string }) =>
      request(
        trick.sendEvent<Result & { approved: number; left_out: Counts }>('people_approved', input),
      ),
    exportTable: (input: { table_id: string; scope: ExportScope; offset: string }) =>
      request(trick.query<ExportTableReply>('export_table', input)),
    formulaPreview: (input: { table_id: string; formula: string }) =>
      request(trick.query<FormulaPreviewReply>('formula_preview', input)),
    listAccess: () => request(trick.query<ListAccessReply>('list_access')),
    accessGranted: (input: { table_id: number; email: string; role: GrantRole }) =>
      request(trick.sendEvent<Result & { seen: boolean }>('access_granted', input)),
    accessRemoved: (input: { table_id: number; email: string }) =>
      request(trick.sendEvent<Result & { stopped: number }>('access_removed', input)),
    // pana:api (npm run trick:add inserts methods above this line)
  };
}

export type Api = ReturnType<typeof createApi>;
