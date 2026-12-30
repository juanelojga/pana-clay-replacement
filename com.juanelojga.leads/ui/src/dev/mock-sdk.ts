// Local development only: never part of the build (see main.ts).
// Same shape and failure modes as the real SDK (docs/frontend.md §16).
//
// In the browser console:
//   localStorage.mockMode = 'empty' | 'error' | 'slow' | ''   then reload
//   mock.add('Atlas', 'atlas.example')
//   mock.asGuest('ed@team.example', 'write') or mock.asOwner()   local fixture only
//   mock.reset()             back to the seed data
import type { QueryParams, TrickSdk, Result } from '../lib/sdk';
type Input = Record<string, unknown>;
export type Invoke = (name: string, input?: Input) => Promise<Result>;
type Handler = (invoke: Invoke, input: Input) => Promise<Result>;

async function request(name: string, input: Input = {}): Promise<Result> {
  const response = await fetch('/__leads_mock', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      input,
      guest: JSON.parse(sessionStorage.getItem('leadsMockGuest') ?? 'null'),
    }),
  });
  if (!response.ok) throw new Error('Request failed: ' + response.status);
  return response.json();
}

const handlers: { query: Record<string, Handler>; event: Record<string, Handler> } = {
  query: {
    overview: (invoke, input) => invoke('overview', input),
    list_tables: (invoke, input) => invoke('list_tables', input),
    get_table: (invoke, input) => invoke('get_table', input),
    list_rows: (invoke, input) => invoke('list_rows', input),
    get_row: (invoke, input) => invoke('get_row', input),
    import_preview: (invoke, input) => invoke('import_preview', input),
    pending_work: (invoke, input) => invoke('pending_work', input),
    list_runs: (invoke, input) => invoke('list_runs', input),
    run_preview: (invoke, input) => invoke('run_preview', input),
    treg_status: (invoke, input) => invoke('treg_status', input),
    list_do_not_contact: (invoke, input) => invoke('list_do_not_contact', input),
    export_table: (invoke, input) => invoke('export_table', input),
    formula_preview: (invoke, input) => invoke('formula_preview', input),
    list_access: (invoke, input) => invoke('list_access', input),
    // pana:mock-query (npm run trick:add inserts query handlers above this line)
  },
  event: {
    table_created: (invoke, input) => invoke('table_created', input),
    table_renamed: (invoke, input) => invoke('table_renamed', input),
    table_removed: (invoke, input) => invoke('table_removed', input),
    column_added: (invoke, input) => invoke('column_added', input),
    row_added: (invoke, input) => invoke('row_added', input),
    cell_edited: (invoke, input) => invoke('cell_edited', input),
    rows_removed: (invoke, input) => invoke('rows_removed', input),
    column_changed: (invoke, input) => invoke('column_changed', input),
    column_moved: (invoke, input) => invoke('column_moved', input),
    column_hidden: (invoke, input) => invoke('column_hidden', input),
    column_removed: (invoke, input) => invoke('column_removed', input),
    import_started: (invoke, input) => invoke('import_started', input),
    import_chunk_added: (invoke, input) => invoke('import_chunk_added', input),
    import_finished: (invoke, input) => invoke('import_finished', input),
    company_search_started: (invoke, input) => invoke('company_search_started', input),
    work_claimed: (invoke, input) => invoke('work_claimed', input),
    companies_found: (invoke, input) => invoke('companies_found', input),
    run_stopped: (invoke, input) => invoke('run_stopped', input),
    run_resumed: (invoke, input) => invoke('run_resumed', input),
    column_saved: (invoke, input) => invoke('column_saved', input),
    run_started: (invoke, input) => invoke('run_started', input),
    answers_saved: (invoke, input) => invoke('answers_saved', input),
    table_duplicated: (invoke, input) => invoke('table_duplicated', input),
    treg_connected: (invoke, input) => invoke('treg_connected', input),
    treg_limits_set: (invoke, input) => invoke('treg_limits_set', input),
    treg_disconnected: (invoke, input) => invoke('treg_disconnected', input),
    person_rejected: (invoke, input) => invoke('person_rejected', input),
    decision_undone: (invoke, input) => invoke('decision_undone', input),
    do_not_contact_added: (invoke, input) => invoke('do_not_contact_added', input),
    do_not_contact_removed: (invoke, input) => invoke('do_not_contact_removed', input),
    person_deleted: (invoke, input) => invoke('person_deleted', input),
    person_approved: (invoke, input) => invoke('person_approved', input),
    people_approved: (invoke, input) => invoke('people_approved', input),
    access_granted: (invoke, input) => invoke('access_granted', input),
    access_removed: (invoke, input) => invoke('access_removed', input),
    run_reported: (invoke, input) => invoke('run_reported', input),
    guest_company_search_started: (invoke, input) => invoke('guest_company_search_started', input),
    guest_run_started: (invoke, input) => invoke('guest_run_started', input),
    guest_run_resumed: (invoke, input) => invoke('guest_run_resumed', input),
    // pana:mock-event (npm run trick:add inserts event handlers above this line)
  },
};

export function Trick({ id, invoke = request }: { id: string; invoke?: Invoke }) {
  async function run<T>(kind: 'query' | 'event', name: string, input: Input): Promise<T> {
    const mode = localStorage.getItem('mockMode');
    if (mode === 'slow') await new Promise((r) => setTimeout(r, 3000));
    if (mode === 'error') throw new Error('Request failed: 500');
    if (!Object.hasOwn(handlers[kind], name)) throw new Error('Request failed: 404');
    return (await handlers[kind][name](invoke, input)) as T;
  }
  const sdk: TrickSdk = {
    id,
    query: (name: string, params: QueryParams = {}) => run('query', name, params),
    sendEvent: (name: string, input: Input = {}) => run('event', name, input),
    notify: async (message: string) => console.info('[mock notify]', message),
  };
  const changed = () => window.postMessage({ type: 'mano-trick-data-changed', trick_id: id }, '*');
  async function add(name: string, domain: string) {
    const { items } = await sdk.query<{ items: { id: number; kind: string }[] }>('list_tables');
    const table =
      items.find((t) => t.kind === 'companies') ??
      (await sdk.sendEvent<{ id: number }>('table_created', {
        name: 'Hospital software',
        kind: 'companies',
      }));
    const { columns } = await sdk.query<{ columns: { id: number; builtin: string }[] }>(
      'get_table',
      { id: table.id },
    );
    const values = Object.fromEntries(
      columns.filter((c) => c.builtin).map((c) => [c.id, c.builtin === 'name' ? name : domain]),
    );
    const result = await sdk.sendEvent('row_added', {
      table_id: table.id,
      values: JSON.stringify(values),
    });
    changed();
    return result;
  }
  async function initialize() {
    if (localStorage.getItem('mockMode') === 'error') return;
    if (localStorage.getItem('mockMode') === 'empty') {
      await invoke('reset');
    } else if (((await invoke('initialize')) as Result & { seed: boolean }).seed) {
      await add('Northstar Health', 'northstar.example');
      await add('Pine Systems', 'pine.example');
    }
  }
  async function reset() {
    await invoke('reset');
    await initialize();
    changed();
  }
  function asGuest(email: string, permission: 'read' | 'write' = 'write') {
    sessionStorage.setItem('leadsMockGuest', JSON.stringify({ email, permission }));
    location.reload();
  }
  function asOwner() {
    sessionStorage.removeItem('leadsMockGuest');
    location.reload();
  }
  Object.assign(window, { mock: { add, reset, sdk, asGuest, asOwner } });
  return Object.assign(sdk, { initialize });
}
