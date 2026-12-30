import { money } from './values';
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

export function researchRequest(column: Column) {
  const { settings } = column;
  if (column.type === 'message_draft')
    return settings.instructions + ' · Up to ' + settings.max_words + ' words';
  if (column.type === 'work_email') return 'Find work emails';
  if (column.type === 'find_people')
    return 'Find up to ' + settings.max_people + ' per company for ' + settings.titles?.join(', ');
  return settings.question || settings.ideal_customer || '';
}

type Quote = Pick<
  RunPreviewReply,
  'max_cost' | 'budget_left' | 'calls' | 'max_per_check' | 'max_per_lookup' | 'unpaid' | 'mock'
>;

export function priceText(quote: Quote) {
  const { max_cost, budget_left, calls, max_per_check, max_per_lookup, unpaid, mock } = quote;
  if (!max_cost) return unpaid || 'No treg cost.';
  const parts = [];
  if (calls?.checks && max_per_check)
    parts.push(
      labelCount(calls.checks, 'email check') + ' at up to ' + money(max_per_check) + ' each',
    );
  if (calls?.lookups && max_per_lookup)
    parts.push(
      labelCount(calls.lookups, 'lookup') + ' at up to ' + money(max_per_lookup) + ' each',
    );
  return (
    'Up to ' +
    money(max_cost) +
    ': ' +
    parts.join(' and ') +
    '. ' +
    (budget_left !== null ? money(budget_left) + " of this month's budget is left. " : '') +
    (mock ? 'Simulated charges. ' : '') +
    'A miss may still cost money.'
  );
}
export const costChanged = 'The cost changed. Check the confirmation again.';
export const runFor = (cost: number) => 'Run for up to ' + money(cost);
const changed = 'The rows to run changed. Check the confirmation again.';

export function sharingNotice(kind: string, lookup: boolean, mock = false) {
  const target = mock ? ' The offline treg simulator receives ' : ' treg receives ';
  if (kind === 'company_search') return target + 'the search description and paging information.';
  if (kind === 'find_people')
    return (
      target +
      (mock
        ? 'the company, domain and job titles.'
        : 'the company domain, job titles and result limit.')
    );
  if (!lookup) return target + 'only candidate emails.';
  return (
    target +
    'candidate emails and may receive ' +
    (mock ? 'the name, role, company and domain.' : 'the person’s name and company domain.')
  );
}

/** Table runs and draft tests have the same approval and lost-response rules. */
export async function launch(store: Leads, input: RunInput, preview: RunPreviewReply) {
  const origin = store.route;
  const currentColumn = () => store.columns.find((c) => c.id === input.column_id);
  const expected = target(store.table?.name, currentColumn());
  const column = currentColumn()!;
  const { name, type } = column;
  const prior = Math.max(0, ...store.runs.map((r) => r.id));
  const scope = {
    test: 'First qualifying test rows',
    selected: 'Selected rows',
    all: 'All qualifying rows',
  }[input.scope];
  let change = '';
  while (store.route === origin && !store.problem && !store.busy && !store.running) {
    if (!preview.rows)
      throw new HandlerError('No rows need this column right now. ' + skippedText(preview));
    const rows =
      type === 'work_email' || type === 'message_draft'
        ? preview.rows + (preview.rows === 1 ? ' person' : ' people')
        : type === 'find_people'
          ? preview.rows + (preview.rows === 1 ? ' company' : ' companies')
          : labelCount(preview.rows);
    const research =
      type === 'message_draft'
        ? 'Pana drafts from sourced facts only. Changed messages return people to Pending. Nothing is sent. '
        : preview.stored === preview.rows
          ? 'Check the stored candidates. No new Pana research. '
          : preview.stored
            ? 'Check stored candidates for ' +
              labelCount(preview.stored) +
              '. Pana uses your research allowance for the rest. '
            : 'Pana does the research using saved row values and your allowance. ';
    const sharing = preview.max_cost
      ? sharingNotice(type, !!preview.calls?.lookups, preview.mock)
      : '';
    focus(origin.screen === 'column' ? 'test' : 'review-run');
    if (
      !(await store.confirm(
        'Run “' + name + '” on ' + rows + '?',
        change +
          scope +
          ' in “' +
          store.table?.name +
          '”. ' +
          (type === 'work_email'
            ? ''
            : (type === 'message_draft' ? 'Draft ' : 'Research ') +
              quotedRequest(researchRequest(column)) +
              ' ') +
          skippedText(preview) +
          ' ' +
          (input.redo ? 'Replace earlier research. ' : '') +
          research +
          priceText(preview) +
          sharing,
        preview.max_cost ? runFor(preview.max_cost) : 'Run ' + rows,
        false,
      ))
    )
      return false;
    if (store.route !== origin || store.busy) return false;
    store.busy = 'run';
    try {
      const current = await store.api.getTable({ id: origin.table! }).catch((error: unknown) => {
        if (error instanceof HandlerError) throw error;
        throw new HandlerError(
          "Couldn't finish the review. No run started. Review your choices and try again.",
        );
      });
      if (store.route !== origin) return false;
      const col = current.columns.find((c) => c.id === input.column_id);
      if (
        !col ||
        target(current.table.name, col) !== expected ||
        (input.scope === 'selected' &&
          (store.changing || input.row_ids !== JSON.stringify(store.selectedIds)))
      ) {
        await store.refresh();
        throw new HandlerError('The table changed. Check the column and rows before running.');
      }
      let failure: unknown;
      try {
        await store.api.runStarted(
          {
            ...input,
            row_ids: preview.reviewed_rows,
            expected_rows: preview.rows,
            expected_cost: preview.max_cost,
          },
          current.table.role,
        );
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
        ![changed, costChanged].includes(failure.message) ||
        store.running ||
        target(store.table?.name, currentColumn()) !== expected
      )
        throw failure;
      if (input.scope === 'selected')
        input = { ...input, row_ids: JSON.stringify(store.selectedIds) };
      const next = await store.api.runPreview(input);
      change =
        next.max_cost !== preview.max_cost
          ? 'The cost changed. '
          : next.rows === preview.rows
            ? 'The rows changed. '
            : 'The count changed. ';
      preview = next;
    } finally {
      store.busy = '';
      await tick();
    }
  }
  return false;
}
