import { tick } from 'svelte';
import type { LeadRow, RowDetail } from './api';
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
  return store.view.selected;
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

export function reviewedRows(rows: LeadRow[]) {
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
      (table.kind === 'people'
        ? ' Decisions here are removed. Copies in other tables stay and the people can be imported again.'
        : '') +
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
    store.view.selected = store.view.selected.filter(
      (row) => !selected.some((s) => s.id === row.id),
    );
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

export async function deletePerson(store: Leads, row: RowDetail, name: string) {
  if (store.busy || store.decision) return '';
  const origin = store.route;
  const known = row.has_address;
  const scope = row.deletion;
  if (!scope) return 'Refresh to check which rows will be deleted.';
  const company = row.company?.name;
  const approved = await store.confirm(
    'Delete ' + name + (company ? ' at ' + company : '') + '?',
    'This removes the person from every table, including copies with the same email. ' +
      (store.table?.role === 'editor' ? 'Counts cover only tables you can see. ' : '') +
      labelCount(scope.rows) +
      ' will be deleted. ' +
      (scope.shared_rows
        ? 'Shared addresses will be cleared from ' +
          labelCount(scope.shared_rows, 'other row') +
          '. '
        : '') +
      (scope.blocked_rows
        ? 'Of those, ' +
          labelCount(scope.blocked_rows) +
          ' will lose any approval and be excluded from research and both exports. '
        : '') +
      (scope.pending
        ? 'This stops ' +
          labelCount(scope.pending, 'pending task') +
          (scope.company_lookups
            ? ', including Find people for the affected companies and other roles'
            : '') +
          '. Calls already sent may still be charged. '
        : '') +
      (known
        ? 'Known addresses will be blocked from reimport.'
        : 'No email is known. A later import could add this person again.') +
      (store.drafts.edits[row.id] ? ' Your unsaved edit will be lost.' : '') +
      ' This cannot be undone.',
    'Delete from every table',
  );
  if (!approved || store.busy || store.route !== origin) return '';
  store.busy = 'delete-person';
  try {
    const latest = await store.api.getRow({ id: row.id });
    if (store.route !== origin) return '';
    if (latest.row.deletion?.revision !== scope.revision) {
      await store.refresh();
      return 'This person changed. Review the row and try again.';
    }
    const result = await store.api.personDeleted({ row_id: row.id, revision: scope.revision });
    delete store.drafts.edits[row.id];
    store.view.selected = [];
    if (store.route === origin) {
      const parent = { screen: 'table', table: row.table_id } as const;
      store.nextNotice =
        'Deleted ' +
        labelCount(result.removed) +
        (store.table?.role === 'editor' ? ' in tables you can see. ' : '. ') +
        (result.blocked
          ? 'Known addresses are blocked from reimport.'
          : 'No email was known. A later import could add this person again.');
      if (origin.deep) void store.open(parent, true);
      else store.back(parent);
    } else await store.refresh();
    return '';
  } catch (error) {
    await store.refresh();
    return message(error, "Couldn't confirm deletion. Check the row before trying again.");
  } finally {
    store.busy = '';
    await tick();
    if (store.route === origin && document.activeElement === document.body) focus('delete-person');
  }
}
