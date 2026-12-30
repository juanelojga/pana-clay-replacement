import { SvelteMap, SvelteSet, SvelteURLSearchParams } from 'svelte/reactivity';
import { emailFilters } from './values';
import { tick } from 'svelte';
import {
  HandlerError,
  viewerOnly,
  type Identity,
  type Pricing,
  type ListTablesReply,
  type ListAccessReply,
  type Api,
  type Column,
  type Filter,
  type LeadTable,
  type LeadRow,
  type ListRowsReply,
  type ListDoNotContactReply,
  type ListRunsReply,
  type RowDetail,
  type Run,
  type Summary,
  type TregStatusReply,
  type Limits,
} from './api';
import { newDraft, columnKey, refreshColumn, retainDrafts, type Drafts } from './drafts';

export type Route = {
  screen: 'tables' | 'access' | 'contacts' | 'treg' | 'new' | 'table' | 'column' | 'row' | 'add';
  table?: number;
  column?: number;
  row?: number;
  rowOffset?: number;
  deep?: boolean;
  emailStatus?: string;
};
interface Position {
  focus: string;
  top: number;
  gridTop: number;
  gridLeft: number;
  viewId?: number;
}
type Entry = { leads: Route; position?: Position };
export const freshView = () => ({
  search: '',
  filters: [] as Filter[],
  sort: '',
  direction: 'asc',
  offset: 0,
  columnsOpen: false,
  historyOpen: false,
  runOpen: false,
  selected: [] as LeadRow[],
});
const home: Route = { screen: 'tables' };
const freshDrafts = (): Drafts => ({
  runs: {},
  filters: {},
  create: {},
  columns: {},
  rows: {},
  edits: {},
  names: {},
});
const emptyPage = (): ListRowsReply => ({ ok: true, items: [], matching: 0, total: 0 });
export const message = (err: unknown, fallback: string) =>
  err instanceof HandlerError ? err.message : fallback;
export const labelCount = (n: number, noun = 'row') =>
  n.toLocaleString() + ' ' + noun + (n === 1 ? '' : 's');
export const stateText = {
  queued: 'Queued',
  working: 'Working',
  checking: 'Checking',
  paused: 'Paused',
  failed: 'Failed',
  not_found: 'Not found',
  empty: 'Empty',
  done: 'Done',
};

export type Decision = {
  title: string;
  detail: string;
  action: string;
  destructive: boolean;
  resolve: (ok: boolean) => void;
};
export class Leads {
  decision = $state.raw<Decision | null>(null);
  confirm(title: string, detail: string, action: string, destructive = true): Promise<boolean> {
    if (this.decision || this.busy || document.querySelector('dialog[open]'))
      return Promise.resolve(false);
    return new Promise((resolve) => {
      this.decision = {
        title,
        detail,
        action,
        destructive,
        resolve: (ok) => {
          this.decision = null;
          resolve(ok);
        },
      };
    });
  }
  readonly api: Api;
  route = $state<Route>(home);
  ready = $state(false);
  problem = $state('');
  notice = $state('');
  nextNotice = '';
  busy = $state('');
  changing = $state(false);
  me = $state.raw<Identity | null>(null);
  owner = $derived(this.me?.role === 'owner');
  canCreate = $state(false);
  access = $state.raw<ListAccessReply | null>(null);
  accessDraft = $state({ table: '', email: '', role: 'viewer' });
  pricing = $state.raw<Pricing | null>(null);
  treg = $state.raw<TregStatusReply | null>(null);
  amounts = $state<Partial<Record<keyof Limits, string>>>({});
  contactPage = $state.raw<ListDoNotContactReply>({ ok: true, items: [] });
  contactView = $state({ search: '', cursors: [] as number[] });
  contactDraft = $state({ open: false, text: '', reason: '', file: newDraft().csv });
  tables = $state.raw<Summary[]>([]);
  table = $state.raw<LeadTable | null>(null);
  canBlock = $derived(this.owner || this.tables.some((t) => t.role === 'editor'));
  viewer = $derived(this.table?.role === 'viewer');
  columns = $state.raw<Column[]>([]);
  page = $state.raw<ListRowsReply>(emptyPage());
  row = $state.raw<RowDetail | null>(null);
  runs = $state.raw<Run[]>([]);
  tableSpending = $state.raw<ListRunsReply['spending']>();
  testRows = $state.raw<LeadRow[]>([]);
  testRun = $derived(
    this.runs.find((r) => r.column_id === this.route.column && r.scope === 'test'),
  );
  running = $derived(this.runs.find((r) => r.state === 'running' || r.state === 'paused'));
  tableGeneration = $state(0);
  columnRefresh = $state(0);
  view = $state(freshView());
  selectedIds = $derived(this.view.selected.map((row) => row.id));
  drafts = $state<Drafts>(freshDrafts());
  #wanted = 0;
  #load: Promise<void> | null = null;
  #scroll: Position | undefined;
  // Keep searches and selections in memory. History records only a numeric reference.
  #views: ({ table: number; view: ReturnType<typeof freshView> } | undefined)[] = [];
  #arrive = true;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #keys = new SvelteMap<string, string>();
  constructor(api: Api) {
    this.api = api;
  }

  #identity(data: ListTablesReply) {
    // A refusal may be for a linked table. Reconcile against the new table list
    // rather than losing work on unrelated tables or keeping revoked drafts.
    const visible = new SvelteSet(data.items.map((table) => table.id));
    retainDrafts(this.drafts, visible, data.can_create);
    this.#views = this.#views.map((saved) =>
      saved && visible.has(saved.table) ? saved : undefined,
    );
    this.me = data.me;
    this.canCreate = data.can_create;
    this.pricing = data.pricing ?? null;
    if (this.#changed('tables', data.items)) {
      // Cancel a stale confirmation on Home even when no individual table is open.
      if (
        this.tables.some(
          (old) =>
            old.role !== 'viewer' &&
            !data.items.some((t) => t.id === old.id && t.role === old.role),
        )
      ) {
        this.decision?.resolve(false);
      }
      this.tables = data.items;
    }
    if (!this.owner) {
      this.treg = null;
      this.access = null;
      this.contactPage = { ok: true, items: [] };
    }
  }
  #refused(why: string, shareGone = false) {
    if (why === viewerOnly && this.route.table) {
      this.notice = why;
      void this.refresh();
      return;
    }
    // Whole-trick revocation has no authorized drafts to restore.
    if (shareGone || (this.route.screen === 'tables' && !this.ready)) {
      this.#views = [];
      this.drafts = freshDrafts();
    }
    this.#keys.clear();
    this.view = freshView();
    this.tableGeneration++;
    this.row = null;
    this.table = null;
    this.columns = [];
    this.page = emptyPage();
    this.runs = [];
    this.testRows = [];
    this.tables = [];
    this.access = null;
    this.accessDraft = { table: '', email: '', role: 'viewer' };
    this.contactPage = { ok: true, items: [] };
    this.contactView = { search: '', cursors: [] };
    this.contactDraft = { open: false, text: '', reason: '', file: newDraft().csv };
    this.treg = null;
    this.pricing = null;
    this.amounts = {};
    this.me = null;
    this.canCreate = false;
    // A denied home query (for example a revoked Pana share) must not retry in a loop.
    if (this.route.screen === 'tables' && !this.ready) return;
    this.nextNotice = why;
    void this.open(home, true);
  }

  hasUnsavedEdit(row: number, column: number, saved: string) {
    const draft = this.drafts.edits[row];
    return draft?.column === column && draft.value !== saved;
  }

  #changed(name: string, value: unknown) {
    const key = JSON.stringify(value);
    if (this.#keys.get(name) === key) return false;
    this.#keys.set(name, key);
    return true;
  }
  #save(destination: Route) {
    const grid = document.getElementById('grid');
    const position: Position = {
      top: window.scrollY,
      gridTop: grid?.scrollTop ?? 0,
      gridLeft: grid?.scrollLeft ?? 0,
      focus: document.activeElement?.id ?? '',
    };
    if (this.route.table && destination.table !== this.route.table)
      position.viewId = this.#views.push({ table: this.route.table, view: this.view }) - 1;
    history.replaceState({ leads: $state.snapshot(this.route), position }, '');
  }
  attachColumn(id: number) {
    this.route.column = id;
    history.replaceState({ leads: $state.snapshot(this.route) }, '');
  }
  attachImport(id: number) {
    this.route.table = id;
    history.replaceState({ leads: $state.snapshot(this.route) }, '');
  }
  async open(route: Route, replace = false) {
    if (!replace) this.#save(route);
    history[replace ? 'replaceState' : 'pushState']({ leads: $state.snapshot(route) }, '');
    return this.#go(route);
  }
  #go(route: Route, position?: Position) {
    clearTimeout(this.#timer);
    if (route.table !== this.route.table) {
      this.view = this.#views[position?.viewId ?? -1]?.view ?? freshView();
      this.table = null;
      this.row = null;
      this.columns = [];
      this.runs = [];
      this.tableSpending = undefined;
      this.testRows = [];
      this.page = emptyPage();
      this.#keys.clear();
    }
    this.decision?.resolve(false);
    this.route = route;
    this.problem = '';
    this.notice = this.nextNotice;
    this.nextNotice = '';
    this.ready = false;
    this.changing = false;
    this.#scroll = position;
    this.#arrive = true;
    return this.refresh();
  }
  back(fallback: Route) {
    const nav = window.navigation;
    if (nav?.canGoBack) nav.back();
    else void this.open(fallback, true);
  }
  #rows(
    table_id: number,
    offset: number | `row:${number}`,
    filters = this.view.filters,
    sort = this.view.sort,
  ) {
    return this.api.listRows({
      table_id,
      search: this.view.search,
      filters: JSON.stringify(filters),
      sort,
      direction: this.view.direction,
      offset,
    });
  }
  async stepRow(step: -1 | 1) {
    const route = this.route;
    if (!route.row || !route.table || this.busy) return;
    const index = this.page.items.findIndex((r) => r.id === route.row);
    const neighbor = step === 1 ? this.page.following : this.page.previous;
    if (neighbor !== undefined) {
      if (neighbor) await this.open({ ...route, row: neighbor }, true);
      return;
    }
    if (index === -1) return;
    this.busy = 'step';
    try {
      const v = this.view;
      let offset = route.rowOffset ?? v.offset;
      let next = this.page.items[index + step];
      if (!next) {
        offset += step * 100;
        const page = await this.#rows(route.table, offset);
        next = page.items[step === 1 ? 0 : page.items.length - 1];
      }
      if (this.route !== route) return;
      this.busy = '';
      if (next) await this.open({ ...route, row: next.id, rowOffset: offset }, true);
      else await this.refresh();
    } catch (error) {
      this.problem = message(error, "Couldn't load the row. Try again.");
    } finally {
      this.busy = '';
    }
  }
  async #restore(generation: number) {
    if (!this.#arrive) return;
    await tick();
    if (generation !== this.#wanted) return;
    const pos = this.#scroll;
    this.#arrive = false;
    const grid = document.getElementById('grid');
    if (grid) {
      grid.scrollTop = pos?.gridTop ?? 0;
      grid.scrollLeft = pos?.gridLeft ?? 0;
    }
    if (window.scrollY || pos?.top) window.scrollTo(0, pos?.top ?? 0);
    const target =
      (pos?.focus && document.getElementById(pos.focus)) ||
      document.querySelector<HTMLElement>('#screen-heading, h1, [role=alert]');
    target?.focus({ preventScroll: true });
  }
  async #samples(table_id: number, ids: number[], generation: number, messages: boolean) {
    const loaded = new SvelteMap<number, LeadRow>();
    for (const id of ids) {
      if (loaded.has(id)) continue;
      // A message needs the cited facts from row detail. Read at most five,
      // one at a time, without adding private evidence to every list page.
      if (messages) {
        const { row } = await this.api.getRow({ id });
        if (generation !== this.#wanted) return [];
        loaded.set(id, {
          id,
          revision: row.revision,
          cells: Object.fromEntries(row.cells.map((c) => [c.column_id, c])),
        });
        continue;
      }
      const page = await this.api.listRows({
        table_id,
        offset: `row:${id}`,
        search: '',
        filters: '[]',
        sort: '',
        direction: 'asc',
      });
      if (generation !== this.#wanted) return [];
      for (const row of page.items) loaded.set(row.id, row);
    }
    return ids.flatMap((id) => loaded.get(id) ?? []);
  }
  async #loadTable(route: Route, poll: boolean, generation: number) {
    let id = route.table;
    const detail = route.row ? (await this.api.getRow({ id: route.row })).row : null;
    if (generation !== this.#wanted) return;
    if (detail && !id) {
      id = detail.table_id;
      this.route = { ...route, table: id };
      history.replaceState({ leads: $state.snapshot(this.route) }, '');
    }
    if (!id) return;
    const table_id = id;
    const meta = poll && this.table?.role === 'owner' ? null : await this.api.getTable({ id });
    if (generation !== this.#wanted) return;
    if (meta && this.table && meta.table.role !== this.table.role) {
      // Enforce the role as soon as it arrives, even if a slower rows request fails.
      this.#changed('table', meta.table);
      this.table = meta.table;
      this.decision?.resolve(false);
      this.notice =
        'Your role changed to ' +
        { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' }[meta.table.role] +
        '.';
      this.view.selected = [];
      this.view.runOpen = false;
      this.tableGeneration++;
    }
    if (meta?.table.role === 'viewer') {
      this.view.selected = [];
      this.view.runOpen = false;
    }
    if (meta?.table.role === 'viewer' && ['new', 'add', 'column'].includes(route.screen)) {
      this.nextNotice = 'Your role changed to Viewer.';
      void this.open({ screen: 'table', table: id }, true);
      return;
    }
    if (meta) {
      this.pricing = meta.pricing ?? null;
      if (route.screen === 'column' && meta.table.role === 'owner') {
        this.pricing = await this.api.tregStatus().catch(() => null);
        if (generation !== this.#wanted) return;
      }
    }
    const columns = meta?.columns ?? this.columns;
    const applyMeta = () => {
      if (meta && this.#changed('table', meta.table)) this.table = meta.table;
      if (meta && this.#changed('columns', columns)) {
        this.columns = columns;
        for (const col of columns) {
          const draft = this.drafts.columns[columnKey(table_id, col.id)];
          if (draft) refreshColumn(draft, col);
        }
      }
    };
    if (route.screen === 'new' || route.screen === 'add') return applyMeta();
    const v = this.view;
    if (route.emailStatus && this.#arrive) {
      // A test run saves addresses while the column is still a draft.
      const email = columns.find((c) => c.type === 'work_email');
      if (email && emailFilters.some((f) => f.value === route.emailStatus)) {
        v.filters = [{ column_id: email.id, op: 'email_status_is', value: route.emailStatus }];
      } else this.notice = 'This email filter is unavailable. Showing all rows.';
    }
    const filters = v.filters.filter(
      (f) =>
        f.op === 'approval_is' ||
        f.op === 'blocked_is' ||
        columns.some((c) => c.id === f.column_id),
    );
    const sort = columns.some((c) => String(c.id) === v.sort) ? v.sort : '';
    const { items: runs, spending } = await this.api.listRuns({ table_id });
    if (generation !== this.#wanted) return;
    if (route.screen === 'column') {
      if (route.column && !columns.some((c) => c.id === route.column))
        throw new HandlerError('That column no longer exists.');
      const test = runs.find((r) => r.column_id === route.column && r.scope === 'test');
      const rows = await this.#samples(
        table_id,
        test?.row_ids ?? [],
        generation,
        test?.kind === 'message_draft',
      );
      if (generation !== this.#wanted) return;
      applyMeta();
      if (this.#changed('runs', runs)) this.runs = runs;
      if (this.#changed('testRows', rows)) this.testRows = rows;
      return;
    }
    let page = await this.#rows(table_id, route.row ? `row:${route.row}` : v.offset, filters, sort);
    if (generation !== this.#wanted) return;
    if (route.row) {
      this.route.rowOffset = page.offset ?? v.offset;
    } else if (v.offset && v.offset >= page.matching) {
      v.offset = Math.max(0, Math.floor((page.matching - 1) / 100) * 100);
      page = await this.#rows(table_id, v.offset, filters, sort);
      if (generation !== this.#wanted) return;
    }
    if (filters.length !== v.filters.length || sort !== v.sort) {
      v.filters = filters;
      v.sort = sort;
      v.selected = [];
    }
    applyMeta();
    if (detail && this.#changed('row', detail)) this.row = detail;
    if (this.#changed('runs', runs)) this.runs = runs;
    if (this.#changed('tableSpending', spending)) this.tableSpending = spending;
    const changed = this.#changed('page', page);
    if (poll && changed) this.tableGeneration++;
    if (changed) this.page = page;
    if (route.screen === 'table' && v.selected.length) {
      const byId = new SvelteMap(page.items.map((row) => [row.id, row]));
      const across = this.table?.kind === 'people' && page.matching > 100;
      const selected = v.selected
        .filter((row) => across || byId.has(row.id))
        .map((row) => byId.get(row.id) ?? row);
      if (
        selected.length !== v.selected.length ||
        selected.some((row, i) => row.revision !== v.selected[i].revision)
      )
        v.selected = selected;
    }
  }
  async #read(generation: number, poll: boolean) {
    const route = this.route;
    try {
      if (route.screen === 'access') {
        const data = await this.api.listAccess();
        if (generation !== this.#wanted) return;
        this.access = data;
        if (!this.accessDraft.table && data.tables.length)
          this.accessDraft.table = String(data.tables[0].id);
      } else if (
        route.screen === 'tables' ||
        (route.screen === 'new' && !route.table) ||
        (route.screen === 'contacts' && !this.owner)
      ) {
        const data = await this.api.listTables();
        if (generation !== this.#wanted) return;
        this.#identity(data);
        if (
          (route.screen === 'new' && !this.canCreate) ||
          (route.screen === 'contacts' && !this.canBlock)
        ) {
          this.nextNotice = viewerOnly;
          void this.open(home, true);
          return;
        }
        if (route.screen === 'new' && this.owner) {
          // Unavailable price information must not block free research or imports.
          const status = await this.api.tregStatus().catch(() => null);
          if (generation !== this.#wanted) return;
          this.pricing = status;
        }
      }
      if (route.screen === 'contacts' && this.owner) {
        const { search, cursors } = this.contactView;
        const current = () => generation === this.#wanted;
        let index = cursors.length;
        // A removal in chat can empty the last page while the list stays open.
        for (;;) {
          const page = await this.api.listDoNotContact(
            {
              search,
              before: String(cursors[index - 1] ?? ''),
            },
            current,
          );
          if (!current()) return;
          if (page.items.length || !index) {
            if (index !== cursors.length) this.contactView.cursors = cursors.slice(0, index);
            if (this.#changed('contacts', page)) this.contactPage = page;
            break;
          }
          index--;
        }
      } else if (route.screen === 'treg') {
        const data = await this.api.tregStatus();
        if (generation === this.#wanted) this.treg = data;
      } else if (route.table || route.row) await this.#loadTable(route, poll, generation);
      if (generation !== this.#wanted) return;
      this.ready = true;
      this.changing = false;
      this.problem = '';
    } catch (error) {
      if (generation !== this.#wanted) return;
      if (error instanceof HandlerError && error.message.endsWith('no longer exists.')) {
        const fallback: Route =
          !route.deep && route.table && !error.message.includes('table')
            ? { screen: 'table', table: route.table }
            : home;
        void this.open(fallback, true);
        this.notice = error.message;
        return;
      }
      this.problem = message(
        error,
        this.changing && route.screen === 'contacts'
          ? "Couldn't load these entries. Try again or clear your search."
          : this.changing
            ? "Couldn't load these results. Try again or clear your filters."
            : this.ready
              ? "Couldn't refresh. Showing the last results."
              : "Couldn't load this view. Check your connection.",
      );
    }
    if (generation === this.#wanted) await this.#restore(generation);
  }
  refresh = (poll = false): Promise<void> => {
    // Withdraw completed files before any network request, including a failed refresh.
    if (!poll && this.route.screen === 'table') this.tableGeneration++;
    if (this.route.screen === 'column') this.columnRefresh++;
    this.#wanted++;
    if (!this.#load) this.#load = this.#drain(poll);
    return this.#load;
  };
  async #drain(poll: boolean) {
    try {
      let generation;
      do {
        generation = this.#wanted;
        await this.#read(generation, poll);
        poll = false;
      } while (generation !== this.#wanted);
    } finally {
      this.#load = null;
    }
  }
  changeContacts(search: string, cursors: number[] = [], delay = 0) {
    this.changing = true;
    this.contactView = { search, cursors };
    clearTimeout(this.#timer);
    if (delay) {
      this.#wanted++;
      this.#timer = setTimeout(() => void this.refresh(), delay);
    } else void this.refresh();
  }
  changeView(update: Partial<ReturnType<typeof freshView>>, delay = 0) {
    if (this.route.emailStatus && update.filters) {
      delete this.route.emailStatus;
      history.replaceState({ leads: $state.snapshot(this.route) }, '');
    }
    this.changing = true;
    const paging =
      this.table?.kind === 'people' &&
      Object.keys(update).length === 1 &&
      update.offset !== undefined;
    Object.assign(this.view, { offset: 0, selected: paging ? this.view.selected : [] }, update);
    clearTimeout(this.#timer);
    if (delay) {
      this.#wanted++;
      this.#timer = setTimeout(() => void this.refresh(), delay);
    } else void this.refresh();
  }
  watch() {
    const stopAccess = this.api.watchAccess((why, shareGone) => this.#refused(why, shareGone));
    history.scrollRestoration = 'manual';
    const entry = history.state as Entry | null;
    const params = new SvelteURLSearchParams(location.search);
    const row = params.get('row'),
      table = params.get('table');
    if (entry?.leads) void this.#go(entry.leads, entry.position);
    else {
      history.replaceState({ leads: home }, '');
      if (params.get('treg') === '1') void this.open({ screen: 'treg' });
      else if (row || table) {
        const id = Number(row || table);
        if (Number.isSafeInteger(id) && id > 0)
          void this.open(
            row
              ? { screen: 'row', row: id, deep: true }
              : {
                  screen: 'table',
                  table: id,
                  ...(params.has('email_status')
                    ? { emailStatus: params.get('email_status')! }
                    : {}),
                },
          );
        else {
          this.notice = 'This link is no longer available.';
          void this.refresh();
        }
      } else void this.refresh();
    }
    const pop = (event: PopStateEvent) => {
      void this.#go(event.state?.leads ?? home, event.state?.position);
    };
    const visible = () => {
      if (!document.hidden) void this.refresh();
    };
    const changed = (e: MessageEvent) => {
      if (
        e.source === window.parent &&
        e.data?.type === 'mano-trick-data-changed' &&
        e.data.trick_id === this.api.trickId
      )
        visible();
    };
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        !this.#load &&
        this.running?.state === 'running' &&
        ['table', 'column', 'row'].includes(this.route.screen)
      )
        void this.refresh(true);
    }, 5000);
    window.addEventListener('popstate', pop);
    window.addEventListener('message', changed);
    document.addEventListener('visibilitychange', visible);
    return () => {
      stopAccess();
      clearInterval(timer);
      clearTimeout(this.#timer);
      window.removeEventListener('popstate', pop);
      window.removeEventListener('message', changed);
      document.removeEventListener('visibilitychange', visible);
    };
  }
}
