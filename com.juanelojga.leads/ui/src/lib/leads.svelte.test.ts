import { it, expect, vi, afterEach } from 'vitest';
import { Leads } from './leads.svelte';
import { createApi } from './api';
import { Trick } from '../dev/mock-sdk';

afterEach(() => {
  vi.useRealTimers();
  history.replaceState(null, '', '/');
});
it('keeps the last good data through a failed refresh and uses one request at a time', async () => {
  const api = createApi(Trick({ id: 'test' }));
  const reply = {
    ok: true,
    me: { role: 'owner' as const, email: '' },
    can_create: true,
    items: [
      {
        role: 'owner' as const,
        created_by: 'owner',
        id: 3,
        name: 'Atlas',
        rows: 2,
        kind: 'companies' as const,
        columns: 2,
        last_run: null,
        created_at: '',
      },
    ],
  };
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  const list = vi
    .spyOn(api, 'listTables')
    .mockImplementationOnce(async () => {
      await wait;
      return reply;
    })
    .mockResolvedValue(reply);
  const store = new Leads(api);
  const loading = store.refresh();
  expect(store.ready).toBe(false);
  void store.refresh();
  expect(list).toHaveBeenCalledTimes(1);
  release();
  await loading;
  expect(list).toHaveBeenCalledTimes(2);
  expect(store.tables[0].name).toBe('Atlas');
  const original = store.tables;
  list.mockRejectedValueOnce(new Error('offline'));
  await store.refresh();
  expect(store.ready).toBe(true);
  expect(store.problem).toMatch(/refresh/i);
  expect(store.tables).toBe(original);
  await store.refresh();
  expect(store.problem).toBe('');
  expect(store.tables).toBe(original);
});
it('discards data from the old screen after navigation and handles gone table links', async () => {
  const api = createApi(Trick({ id: 'test' }));
  vi.spyOn(api, 'listTables').mockResolvedValue({
    ok: true,
    items: [],
    me: { role: 'owner', email: '' },
    can_create: true,
  });
  const store = new Leads(api);
  vi.spyOn(api, 'getTable').mockResolvedValue({
    ok: true,
    table: {
      id: 4,
      name: 'Atlas',
      created_at: '',
      created_by: 'owner',
      role: 'owner',
      kind: 'companies',
      rows: 0,
    },
    columns: [],
  });
  vi.spyOn(api, 'listRuns').mockResolvedValue({ ok: true, items: [] });
  vi.spyOn(api, 'listRows').mockResolvedValue({ ok: true, items: [], matching: 0, total: 0 });
  void store.refresh();
  await store.open({ screen: 'table', table: 4 });
  expect(store.table?.name).toBe('Atlas');
  expect(store.route.screen).toBe('table');
  expect(store.ready).toBe(true);
});

it('polls the active page only while visible and stops after completion', async () => {
  vi.useFakeTimers();
  const api = createApi(Trick({ id: 'test' }));
  const run = {
    id: 7,
    column_id: null,
    column_name: '',
    scope: 'search',
    kind: 'company_search' as const,
    description: 'Hospital software',
    state: 'running' as const,
    done: 0,
    total: 2,
    failed: 0,
    left: 2,
    stalled: false,
    started_by: 'owner',
    worker: 'owner',
    created_at: '',
    finished_at: null,
    real_cost: 0,
    max_cost: 0,
  };
  const meta = vi.spyOn(api, 'getTable').mockResolvedValue({
    ok: true,
    table: {
      id: 4,
      name: 'Market',
      created_at: '',
      created_by: 'owner',
      role: 'owner',
      kind: 'companies',
      rows: 350,
    },
    columns: [],
  });
  const list = vi.spyOn(api, 'listRuns').mockResolvedValue({ ok: true, items: [run] });
  const page = vi
    .spyOn(api, 'listRows')
    .mockResolvedValue({ ok: true, items: [], matching: 350, total: 350 });
  const store = new Leads(api);
  history.replaceState({ leads: { screen: 'table', table: 4 } }, '');
  const stop = store.watch();
  const visible = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  try {
    await vi.advanceTimersByTimeAsync(0);
    expect(store.ready).toBe(true);
    const before = store.page;
    store.view.offset = 200;
    store.view.search = 'Atlas';
    await vi.advanceTimersByTimeAsync(5000);
    expect(store.page).toBe(before);
    expect(meta).toHaveBeenCalledTimes(1);
    expect(page).toHaveBeenCalledTimes(2);
    expect(page).toHaveBeenLastCalledWith(
      expect.objectContaining({ offset: 200, search: 'Atlas' }),
    );
    visible.mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(10000);
    expect(list).toHaveBeenCalledTimes(2);
    visible.mockReturnValue(false);
    list.mockResolvedValue({ ok: true, items: [{ ...run, state: 'finished', left: 0, done: 2 }] });
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(15000);
    expect(list).toHaveBeenCalledTimes(3);
    expect(store.running).toBeUndefined();
  } finally {
    visible.mockRestore();
    stop();
  }
});

it('loads tests by row id outside the current search and page without disturbing the view', async () => {
  const api = createApi(Trick({ id: 'test' }));
  vi.spyOn(api, 'getTable').mockResolvedValue({
    ok: true,
    table: {
      id: 1,
      kind: 'companies',
      name: 'Test',
      rows: 5000,
      created_at: '',
      created_by: 'owner',
      role: 'owner',
    },
    columns: [
      {
        id: 3,
        type: 'ai',
        name: 'Offer',
        settings: { answer: 'yes_no', question: 'Public?' },
        only_run_if: '',
        builtin: '',
        position: 3,
        draft: true,
        hidden: false,
      },
    ],
  });
  vi.spyOn(api, 'listRuns').mockResolvedValue({
    ok: true,
    items: [
      {
        id: 1,
        kind: 'column',
        state: 'finished',
        scope: 'test',
        column_id: 3,
        column_name: 'Offer',
        stalled: false,
        done: 5,
        failed: 0,
        total: 5,
        left: 0,
        description: '',
        row_ids: [101, 102, 103, 104, 5000],
        started_by: 'owner',
        worker: 'owner',
        created_at: '',
        finished_at: '',
        max_cost: 0,
        real_cost: 0,
      },
    ],
  });
  const list = vi.spyOn(api, 'listRows').mockImplementation(async ({ offset }) => ({
    ok: true,
    matching: 5000,
    total: 5000,
    items: (offset === 'row:101' ? [101, 102, 103, 104] : [5000]).map((id) => ({
      id,
      revision: 'sample',
      cells: {},
    })),
  }));
  const store = new Leads(api);
  store.route = { screen: 'table', table: 1 };
  store.view.search = 'Unrelated';
  store.view.offset = 400;
  await store.open({ screen: 'column', table: 1, column: 3 });
  expect(list.mock.calls.map(([q]) => [q.offset, q.search])).toEqual([
    ['row:101', ''],
    ['row:5000', ''],
  ]);
  expect(store.testRows.map((r) => r.id)).toEqual([101, 102, 103, 104, 5000]);
  expect(store.view.offset).toBe(400);
  expect(store.view.search).toBe('Unrelated');
});
