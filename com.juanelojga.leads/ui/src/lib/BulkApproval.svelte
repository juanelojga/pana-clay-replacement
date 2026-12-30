<script lang="ts">
  import { tick } from 'svelte';
  import { focus } from './design';
  import { messageInProgress } from './values';
  import { reviewedRows } from './remove';
  import { message, type Leads } from './leads.svelte';
  import type { Column, Counts } from './api';

  let { store, email }: { store: Leads; email?: Column } = $props();
  let problem = $state('');
  const people = (n: number) => n + (n === 1 ? ' person' : ' people');
  const reasons = (counts: Counts) =>
    counts.length
      ? ' ' +
        counts.reduce((sum, group) => sum + group.count, 0) +
        ' left out · ' +
        counts.map(({ reason, count }) => count + ' ' + reason).join(' · ') +
        '.'
      : '';
  const plan = $derived.by(() => {
    const counts: Counts = [];
    let eligible = 0;
    let unsaved = false;
    let unsavedMessage = false;
    const draft = store.columns.find((c) => c.type === 'message_draft');
    for (const row of store.view.selected) {
      const cell = email && row.cells[email.id];
      const text = draft && row.cells[draft.id];
      const reason = row.blocked
        ? 'Do not contact'
        : row.approval === 'approved'
          ? 'Already approved'
          : messageInProgress(text)
            ? 'Message in progress'
            : !cell?.value || cell.email_status !== 'verified'
              ? 'Email is not Verified'
              : '';
      if (reason) {
        const group = counts.find((x) => x.reason === reason);
        if (group) group.count++;
        else counts.push({ reason, count: 1 });
      } else {
        eligible++;
        if (draft && store.hasUnsavedEdit(row.id, draft.id, text?.value ?? ''))
          unsavedMessage = true;
        if (email && cell && store.hasUnsavedEdit(row.id, email.id, cell.value)) unsaved = true;
      }
    }
    return { eligible, counts, unsaved, unsavedMessage };
  });
  const unavailable = $derived(
    plan.unsavedMessage
      ? 'Save or cancel the message edits on selected rows before approving.'
      : plan.unsaved
        ? 'Save or cancel the email edits on selected rows before approving.'
        : !plan.eligible
          ? 'Nobody can be approved.' + reasons(plan.counts)
          : '',
  );
  async function approve() {
    if (store.busy || store.changing || unavailable || store.decision) return;
    const route = store.route;
    const table = store.table!;
    const rows = reviewedRows(store.view.selected);
    const count = plan.eligible;
    problem = '';
    const confirmed = await store.confirm(
      'Approve ' + count + ' Verified ' + (count === 1 ? 'person?' : 'people?'),
      'Of ' +
        people(store.view.selected.length) +
        ' selected in “' +
        table.name +
        '”, ' +
        count +
        ' will be approved.' +
        reasons(plan.counts),
      'Approve ' + people(count),
      false,
    );
    if (!confirmed || store.route !== route || store.busy) return;
    if (store.changing || rows !== reviewedRows(store.view.selected)) {
      problem = 'The selection changed. Review the rows and try again.';
      return;
    }
    store.busy = 'approve-selected';
    try {
      const result = await store.api.peopleApproved({ table_id: table.id, row_ids: rows });
      if (store.route !== route) return;
      store.view.selected = [];
      store.notice = 'Approved ' + people(result.approved) + '.' + reasons(result.left_out);
    } catch (error) {
      problem = message(error, "Couldn't confirm approval. Check the rows before trying again.");
    } finally {
      if (store.route === route) await store.refresh();
      store.busy = '';
      await tick();
      if (store.route === route)
        focus(store.view.selected.length ? 'approve-selected' : 'screen-heading');
    }
  }
</script>

<button
  type="button"
  id="approve-selected"
  class="pana-button pana-button--primary pana-button--sm"
  disabled={!!unavailable || !!store.busy || store.changing || !!store.problem}
  aria-busy={store.busy === 'approve-selected'}
  aria-describedby={unavailable ? 'no-verified' : undefined}
  onclick={approve}
>
  {store.busy === 'approve-selected' ? 'Approving…' : 'Approve Verified'}
</button>
{#if unavailable}<span id="no-verified" class="secondary">{unavailable}</span>{/if}
{#if problem}<p role="alert">{problem}</p>{/if}
