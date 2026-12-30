<script lang="ts">
  import { emails, when } from './values';
  import ApprovalBadge from './ApprovalBadge.svelte';
  import { tick, type Snippet } from 'svelte';
  import { focus } from './design';
  import { message, type Leads } from './leads.svelte';
  import type { RowDetail } from './api';

  let {
    store,
    row,
    name,
    children,
  }: { store: Leads; row: RowDetail; name: string; children: Snippet } = $props();
  const email = $derived(row.cells.find((c) => c.type === 'work_email'));
  const draft = $derived(row.cells.find((c) => c.type === 'message_draft'));
  const descriptions = {
    approved: 'Approved',
    rejected: 'Rejected',
    undone: 'Decision undone',
    reset_by_edit: 'Returned to Pending after the work email changed',
    reset_by_do_not_contact: 'Approval removed by Do not contact',
  };
  let problem = $state('');
  let result = $state('');
  let resultFor = $state<RowDetail['approval']>();
  const unavailable = $derived(
    row.blocked
      ? 'This person is on Do not contact.'
      : draft && store.hasUnsavedEdit(row.id, draft.column_id, draft.value)
        ? 'Save or cancel the message edit before approving.'
        : draft && ['queued', 'working', 'paused'].includes(draft.state)
          ? 'Wait for the message or stop the run before approving.'
          : email && store.hasUnsavedEdit(row.id, email.column_id, email.value)
            ? 'Save or cancel the email edit before approving.'
            : !email?.value || !email.email_status
              ? 'Find a work email first.'
              : '',
  );
  async function decide(action: 'approve' | 'reject' | 'undo') {
    if (store.viewer || store.busy || store.decision) return;
    const target = row;
    const route = store.route;
    result = problem = '';
    const status = email?.email_status;
    const warning = status === 'risky' || status === 'probable';
    if (action === 'approve') {
      if (unavailable || row.approval === 'approved') return;
      if (warning) {
        const detail =
          status === 'risky'
            ? 'The check was unclear or the server accepts any address.'
            : 'Nobody has checked this address.';
        if (
          !(await store.confirm(
            'Approve ' + name + ' with a ' + emails[status] + ' email?',
            email?.value + ' · ' + detail + ' The message may bounce.',
            'Approve anyway',
            false,
          ))
        )
          return;
        if (route !== store.route || store.busy) return;
      }
    }
    store.busy = action;
    try {
      const { row: current } = await store.api.getRow({ id: target.id });
      if (route !== store.route) return;
      if (current.revision !== target.revision) {
        problem = 'This person changed. Review the row and try again.';
      } else {
        const payload = { row_id: target.id, revision: target.revision };
        if (action === 'approve') {
          await store.api.personApproved({ ...payload, accept_risk: warning });
          resultFor = 'approved';
          result = 'Approved ' + name + '.';
        } else if (action === 'reject') {
          await store.api.personRejected(payload);
          resultFor = 'rejected';
          result = 'Rejected ' + name + '.';
        } else {
          await store.api.decisionUndone(payload);
          resultFor = 'pending';
          result = name + ' is Pending again.';
        }
      }
    } catch (err) {
      problem = message(err, "Couldn't save the decision. Check the row and try again.");
    } finally {
      if (store.route === route) await store.refresh();
      store.busy = '';
      await tick();
      if (store.route === route && document.activeElement === document.body)
        focus(row.approval === 'pending' ? 'reject' : 'undo');
    }
  }
</script>

<section class="stack setup" aria-label="Review {name}">
  <div class="toolbar">
    {#if row.approval}<ApprovalBadge approval={row.approval} />{/if}
    {#if row.blocked}<strong id="approval-reason">Do not contact</strong>{/if}
    {#if row.decided_by && row.decided_at}
      <span class="secondary">
        {row.decided_by} · <time datetime={row.decided_at}>{when(row.decided_at)}</time>
      </span>
    {/if}
  </div>
  <p>
    {row.company?.name || 'No company'} · {email?.value || 'No work email'}{email?.email_status
      ? ' · ' + emails[email.email_status]
      : ''}
  </p>
  {@render children()}
  {#if row.approval === 'pending' && row.decisions?.[0]?.changed === 'message'}
    <p role="status">Pending again because the message changed. Review it before approving.</p>
  {/if}
  {#if !store.viewer && unavailable && !row.blocked}<p id="approval-reason" class="secondary">
      {unavailable}
    </p>{/if}
  <div class="toolbar">
    <button
      id="approve"
      type="button"
      class="pana-button pana-button--primary"
      disabled={store.viewer || !!store.busy || !!unavailable || row.approval === 'approved'}
      aria-describedby={!store.viewer && unavailable ? 'approval-reason' : undefined}
      aria-busy={store.busy === 'approve'}
      onclick={() => decide('approve')}
    >
      {store.busy === 'approve' ? 'Approving…' : 'Approve'}
    </button>
    <button
      id="reject"
      type="button"
      class="pana-button pana-button--secondary"
      disabled={store.viewer || !!store.busy || row.approval === 'rejected'}
      aria-busy={store.busy === 'reject'}
      onclick={() => decide('reject')}
    >
      {store.busy === 'reject' ? 'Rejecting…' : 'Reject'}
    </button>
    {#if row.approval !== 'pending'}
      <button
        id="undo"
        type="button"
        class="pana-button pana-button--ghost"
        disabled={store.viewer || !!store.busy}
        aria-busy={store.busy === 'undo'}
        onclick={() => decide('undo')}
      >
        {store.busy === 'undo' ? 'Undoing…' : 'Undo'}
      </button>
    {/if}
  </div>
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if result && resultFor === row.approval}<p role="status">{result}</p>{/if}
  {#if row.decisions?.length}
    <details class="panel">
      <summary class="pana-button pana-button--secondary pana-button--sm">
        Decision history ({row.decisions.length})
      </summary>
      <ul
        class="pana-list pana-list--divided pana-list--wrap"
        role="list"
        aria-label="Decision history"
      >
        {#each row.decisions as entry, i (i)}
          <li class="pana-list__item">
            <div class="pana-list__content">
              <span class="pana-list__title">
                {entry.changed === 'message'
                  ? 'Returned to Pending after the message changed'
                  : descriptions[entry.action]}
              </span>
              <span class="pana-list__description">
                {entry.by} · <time datetime={entry.at}>{when(entry.at)}</time>
              </span>
            </div>
          </li>
        {/each}
      </ul>
    </details>
  {:else}
    <p class="secondary">No decisions yet.</p>
  {/if}
</section>
