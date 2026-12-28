import { tick } from 'svelte';
import type { LeadRow } from './api';
import { focus } from './design';
import { labelCount, message, type Leads } from './leads.svelte';
import { rowName } from './values';

// A row opened from chat can be outside the current page or filters.
function targets(store: Leads): LeadRow[] {
  if (store.route.screen === 'row' && store.row) {
    const { id, revision, cells } = store.row;
    return [
      { id, revision, cells: Object.fromEntries(cells.map((cell) => [cell.column_id, cell])) },
    ];
  }
  return store.page.items.filter((row) => store.view.selected.includes(row.id));
}

function describe(store: Leads, rows: LeadRow[]) {
  const name = store.columns.find((col) => col.builtin === 'name')!;
  const domain = store.columns.find((col) => col.builtin === 'domain');
  const labels = rows.slice(0, 3).map((row) => {
    const label = rowName(row, name);
    const site = domain && row.cells[domain.id]?.value;
    return '“' + label + '”' + (site && site !== label ? ' (' + site + ')' : '');
  });
  if (rows.length > labels.length) labels.push(rows.length - labels.length + ' more');
  return new Intl.ListFormat('en').format(labels);
}

function reviewedRows(rows: LeadRow[]) {
  return JSON.stringify(rows.map(({ id, revision }) => ({ id, revision })));
}

export async function removeRows(store: Leads) {
  const origin = store.route;
  const table = store.table!;
  const selected = targets(store);
  if (store.busy || !selected.length) return '';
  const row_ids = reviewedRows(selected);
  const action = 'Remove ' + labelCount(selected.length);
  const edits = selected.filter(({ id, cells }) => {
    const edit = store.drafts.edits[id];
    return edit && edit.value !== (cells[edit.column]?.value ?? '');
  }).length;
  const approved = await store.confirm(
    action + '?',
    'This removes ' +
      describe(store, selected) +
      ' from “' +
      table.name +
      '”, including all saved values and any pending research.' +
      (table.people_table_id ? ' Linked people are kept with the company name.' : '') +
      (edits ? ' You will also lose ' + labelCount(edits, 'unsaved edit') + '.' : ''),
    action,
  );
  if (!approved || store.route !== origin || store.busy) return '';
  store.busy = 'remove';
  try {
    // The same row IDs may now refer to different names, domains or values.
    await store.refresh();
    if (store.route !== origin) return '';
    if (store.problem) return 'Could not check the rows. Refresh before removing them.';
    if (
      store.changing ||
      store.table?.name !== table.name ||
      reviewedRows(targets(store)) !== row_ids
    ) {
      return 'The selection changed. Review the rows and try again.';
    }
    await store.api.rowsRemoved({ table_id: table.id, row_ids });
    for (const { id } of selected) delete store.drafts.edits[id];
    if (store.route === origin && origin.screen === 'row') {
      const parent = { screen: 'table', table: table.id } as const;
      if (origin.deep) void store.open(parent, true);
      else store.back(parent);
    } else {
      await store.refresh();
      if (store.route === origin) focus();
    }
    return '';
  } catch (error) {
    await store.refresh();
    return message(error, "Couldn't confirm removal. Check the rows before trying again.");
  } finally {
    store.busy = '';
    // Disabling Remove during the request can leave focus on the document.
    await tick();
    if (store.route === origin && document.activeElement === document.body) focus('remove-rows');
  }
}
