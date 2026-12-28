import { tick } from 'svelte';
import { HandlerError, type Column, type RunInput, type RunPreviewReply } from './api';
import { focus } from './design';
import { labelCount, type Leads } from './leads.svelte';

export function quotedRequest(text: string) {
  return '“' + text + '”' + (/[.!?…]$/u.test(text) ? '' : '.');
}

export function skippedText(preview: RunPreviewReply) {
  const total = preview.skipped.reduce((sum, x) => sum + x.count, 0);
  return total
    ? total.toLocaleString() +
        ' skipped: ' +
        preview.skipped
          .map(({ reason, count }) => count.toLocaleString() + ' ' + reason)
          .join(', ') +
        '.'
    : '0 skipped.';
}

function target(name: string | undefined, col: Column | undefined) {
  if (!col) throw new HandlerError('That column no longer exists.');
  return JSON.stringify([name, col.name, col.settings, col.only_run_if, col.draft]);
}

const changed = 'The rows to run changed. Check the confirmation again.';

/** Table runs and draft tests have the same approval and lost-response rules. */
export async function launch(store: Leads, input: RunInput, preview: RunPreviewReply) {
  const origin = store.route;
  const currentColumn = () => store.columns.find((c) => c.id === input.column_id);
  const expected = target(store.table?.name, currentColumn());
  const { name, settings } = currentColumn()!;
  const prior = Math.max(0, ...store.runs.map((r) => r.id));
  const scope = {
    test: 'First qualifying test rows',
    selected: 'Selected rows',
    all: 'All qualifying rows',
  }[input.scope];
  let change = '';
  while (store.route === origin && !store.problem && !store.busy && !store.running) {
    if (!preview.rows) throw new HandlerError('No rows need this column right now.');
    const rows = labelCount(preview.rows);
    focus(origin.screen === 'column' ? 'test' : 'review-run');
    if (
      !(await store.confirm(
        'Run “' + name + '” on ' + rows + '?',
        change +
          scope +
          ' in “' +
          store.table?.name +
          '”. Research ' +
          quotedRequest(settings.question || settings.ideal_customer || '') +
          ' ' +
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
        target(current.table.name, col) !== expected ||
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
          row_ids: preview.reviewed_rows,
          expected_rows: preview.rows,
          expected_cost: preview.max_cost,
        });
      } catch (error) {
        failure = error;
      }
      // Refresh includes list_runs. A failed refresh blocks another launch until it succeeds.
      await store.refresh();
      if (!failure) return true;
      if (store.route !== origin) {
        // A different screen may be open when a slow start finally fails.
        // Its refresh might not include this table's history.
        store.notice =
          'Could not confirm the run. Check its progress on the table before retrying.';
        return false;
      }
      if (store.problem)
        throw new HandlerError('Could not check the run. Refresh before trying again.');
      if (!(failure instanceof HandlerError)) {
        const { revision } = JSON.parse(preview.reviewed_rows) as { revision: string };
        if (store.runs.some((r) => r.id > prior && r.start_revision === revision)) return true;
        if (store.running) {
          store.notice =
            'Another run started. Your choices are saved. Check progress before retrying.';
          return false;
        }
        throw new HandlerError('No run started. Check the rows and try again.');
      }
      if (
        failure.message !== changed ||
        store.running ||
        target(store.table?.name, currentColumn()) !== expected
      )
        throw failure;
      if (input.scope === 'selected')
        input = { ...input, row_ids: JSON.stringify(store.view.selected) };
      const next = await store.api.runPreview(input);
      change = next.rows === preview.rows ? 'The rows changed. ' : 'The count changed. ';
      preview = next;
    } finally {
      store.busy = '';
      await tick();
    }
  }
  return false;
}
