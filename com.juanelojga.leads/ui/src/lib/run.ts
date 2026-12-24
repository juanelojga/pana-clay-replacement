import { tick } from 'svelte';
import { HandlerError, type RunInput, type RunPreviewReply } from './api';
import { labelCount, type Leads } from './leads.svelte';

export function skippedText(preview: RunPreviewReply) {
  const total = preview.skipped.reduce((sum, x) => sum + x.count, 0);
  return total
    ? total +
        ' skipped: ' +
        preview.skipped.map(({ reason, count }) => count + ' ' + reason).join(', ') +
        '.'
    : '0 skipped.';
}

function target(store: Leads, input: RunInput) {
  const col = store.columns.find((c) => c.id === input.column_id);
  if (!col) throw new HandlerError('That column no longer exists.');
  return JSON.stringify([store.table?.name, col.name, col.settings, col.only_run_if, col.draft]);
}

const changed = 'The rows to run changed. Check the confirmation again.';

/** Table runs and draft tests have the same approval and lost-response rules. */
export async function launch(store: Leads, input: RunInput, preview: RunPreviewReply) {
  const origin = store.route;
  const expected = target(store, input);
  const name = store.columns.find((c) => c.id === input.column_id)!.name;
  const prior = Math.max(0, ...store.runs.map((r) => r.id));
  const scope = {
    test: 'First qualifying test rows',
    selected: 'Selected rows',
    all: 'All qualifying rows',
  }[input.scope];
  let again = false;
  while (store.route === origin && !store.problem && !store.busy && !store.running) {
    if (!preview.rows) throw new HandlerError('No rows need this column right now.');
    const rows = labelCount(preview.rows);
    if (
      !(await store.confirm(
        'Run “' + name + '” on ' + rows + '?',
        (again ? 'The count changed. ' : '') +
          scope +
          ' in “' +
          store.table?.name +
          '”. ' +
          skippedText(preview) +
          ' ' +
          (input.redo ? 'Replace earlier research. ' : '') +
          'Pana does the research using saved row values and your allowance. No treg cost.',
        'Run ' + rows,
        false,
      ))
    )
      return false;
    if (store.route !== origin || store.busy) return false;
    store.busy = 'run';
    try {
      const current = await store.api.getTable({ id: origin.table! });
      if (store.route !== origin) return false;
      const col = current.columns.find((c) => c.id === input.column_id);
      if (
        !col ||
        JSON.stringify([current.table.name, col.name, col.settings, col.only_run_if, col.draft]) !==
          expected ||
        (input.scope === 'selected' &&
          (store.changing || input.row_ids !== JSON.stringify(store.view.selected)))
      ) {
        await store.refresh();
        throw new HandlerError('The table changed. Check the column and rows before running.');
      }
      let failure: unknown;
      try {
        await store.api.runStarted({
          ...input,
          expected_rows: preview.rows,
          expected_cost: preview.max_cost,
        });
      } catch (error) {
        failure = error;
      }
      // Refresh includes list_runs. A failed refresh blocks another launch until it succeeds.
      await store.refresh();
      if (store.route !== origin || !failure) return true;
      if (store.problem)
        throw new HandlerError('Could not check the run. Refresh before trying again.');
      if (!(failure instanceof HandlerError)) {
        if (
          store.runs.some(
            (r) => r.id > prior && r.column_id === input.column_id && r.scope === input.scope,
          )
        )
          return true;
        throw new HandlerError('No run started. Check the rows and try again.');
      }
      if (failure.message !== changed || store.running || target(store, input) !== expected)
        throw failure;
      if (input.scope === 'selected')
        input = { ...input, row_ids: JSON.stringify(store.view.selected) };
      preview = await store.api.runPreview(input);
      again = true;
    } finally {
      store.busy = '';
      await tick();
    }
  }
  return false;
}
