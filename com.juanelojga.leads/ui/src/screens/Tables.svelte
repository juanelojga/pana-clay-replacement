<script lang="ts">
  import { progressText } from '../lib/values';
  import { tick } from 'svelte';
  import { type Summary } from '../lib/api';
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import { actionMenu, focus, formDialog } from '../lib/design';
  import Field from '../lib/Field.svelte';
  import Icon from '../lib/Icon.svelte';
  let { store }: { store: Leads } = $props();
  let editing = $state<Summary | null>(null);
  let duplicate = $state(false);
  let key = $state('');
  const title = $derived(duplicate ? 'Duplicate table' : 'Rename table');
  let dialog: HTMLDialogElement;
  let problem = $state('');
  const drafts = $derived(store.drafts.names);
  $effect(() => {
    if (!editing) return;
    const latest = store.tables.find((t) => t.id === editing?.id);
    if (!latest || latest.role === 'viewer') {
      dialog.close();
      store.notice = latest
        ? 'Your role changed to Viewer.'
        : "You don't have access to that table.";
    }
  });
  async function select(table: Summary, action: string) {
    if (store.busy || table.role === 'viewer') return;
    const { name, id, rows } = table;
    focus('actions-' + id);
    if (action === 'Delete') {
      if (
        !(await store.confirm(
          'Delete “' + name + '”?',
          'This removes ' + labelCount(rows) + ', all columns and any runs. This cannot be undone.',
          'Delete table',
        ))
      )
        return;
      store.busy = 'delete';
      try {
        const latest = await store.api.getTable({ id });
        if (latest.table.rows !== rows || latest.table.name !== name) {
          store.notice = 'The table changed. Review it before deleting.';
        } else await store.api.tableRemoved({ id });
        await store.refresh();
        focus();
      } catch (error) {
        store.notice = message(error, "Couldn't delete the table. Try again.");
      } finally {
        store.busy = '';
      }
      return;
    }
    problem = '';
    editing = table;
    duplicate = action === 'Duplicate';
    key = action + '-' + id;
    drafts[key] ??= duplicate ? '' : name;
    await tick();
    dialog.showModal();
    focus('rename');
  }
  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (store.busy || !editing) return;
    const id = editing.id;
    const name = drafts[key];
    store.busy = duplicate ? 'duplicate' : 'rename';
    problem = '';
    try {
      if (duplicate) await store.api.tableDuplicated({ id, name });
      else await store.api.tableRenamed({ id, name });
      delete drafts[key];
      dialog.close();
      await store.refresh();
    } catch (err) {
      problem = message(
        err,
        duplicate
          ? "Couldn't duplicate the table. Check your tables before retrying."
          : "Couldn't save the name. Try again.",
      );
    } finally {
      store.busy = '';
      await tick();
      if (problem) focus('rename');
    }
  }
</script>

<div class="heading">
  <h1 tabindex="-1" id="screen-heading">Tables</h1>
  <div class="toolbar">
    {#if store.owner}
      <button
        type="button"
        id="access"
        class="pana-button pana-button--secondary"
        onclick={() => store.open({ screen: 'access' })}
      >
        Access
      </button>
    {/if}
    {#if store.canBlock}
      <button
        id="contacts"
        type="button"
        class="pana-button pana-button--secondary"
        onclick={() => {
          if (!store.owner) store.contactDraft.open = true;
          void store.open({ screen: 'contacts' });
        }}
      >
        {store.owner ? 'Do not contact' : 'Add to Do not contact'}
      </button>
    {/if}
    {#if store.owner}
      <button
        type="button"
        class="pana-button pana-button--secondary"
        id="treg"
        onclick={() => store.open({ screen: 'treg' })}
      >
        <Icon name="link-01" />Treg
      </button>
    {/if}
    {#if store.canCreate}
      <button
        type="button"
        class="pana-button pana-button--primary"
        id="new-table"
        onclick={() => store.open({ screen: 'new' })}
      >
        <Icon name="add-01" />New table
      </button>
    {/if}
  </div>
</div>
{#if !store.tables.length}
  <div class="pana-empty-state" role="status">
    <div class="pana-empty-state__icon" aria-hidden="true">
      <Icon name="table" class="pana-icon pana-icon--lg pana-icon--secondary" />
    </div>
    <div class="pana-empty-state__text">
      <h2 class="pana-empty-state__title">No tables yet</h2>
      <p class="pana-empty-state__description">
        {#if store.owner}Create a table to collect and research companies, or bring a CSV.
        {:else if store.canCreate}No tables are shared with you yet. Ask the owner to share one, or
          make your own.
        {:else}No tables are shared with you yet. Ask the owner to share one.{/if}
      </p>
      <p class="pana-empty-state__description">
        {#if store.owner}Ask Pana “Find 50 hospital software companies in Texas”
        {:else if store.canCreate}Ask Pana “Create a company table called Potential partners”
        {:else}Ask Pana “Which tables can I open?”{/if}
      </p>
    </div>
  </div>
{:else}
  <ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Tables">
    {#each store.tables as table (table.id)}
      {@const run = table.last_run}
      {@const linked = store.tables.find(
        (t) => t.id === (table.people_table_id ?? table.company_table_id),
      )}
      <li class="pana-list__item">
        <div class="grow">
          <button
            type="button"
            class="record"
            id="table-{table.id}"
            onclick={() => store.open({ screen: 'table', table: table.id })}
          >
            <span class="pana-list__start">
              <span class="pana-avatar pana-avatar--rounded" aria-hidden="true">
                <span class="pana-avatar__initials">
                  {Array.from(table.name).slice(0, 2).join('').toUpperCase()}
                </span>
              </span>
            </span>
            <span class="pana-list__content">
              <span class="pana-list__title">{table.name}</span>
              {#if !store.owner}
                <span class="pana-badge">{table.role === 'editor' ? 'Editor' : 'Viewer'}</span>
              {/if}
              <span class="pana-list__description">
                {table.kind === 'companies' ? 'Companies' : 'People'} · {labelCount(table.rows)} · {labelCount(
                  table.columns,
                  'column',
                )}{#if table.kind === 'people'}
                  · {(table.approved ?? 0).toLocaleString()} approved{/if}
              </span>
              {#if run}<span class="pana-list__description">
                  {run.kind === 'company_search' ? 'Search' : 'Research'}
                  {run.state} · {progressText(run)}
                </span>{/if}
            </span>
          </button>
          {#if linked}
            <button
              type="button"
              class="cell-link secondary"
              id="linked-{table.id}"
              onclick={() => store.open({ screen: 'table', table: linked.id })}
            >
              Linked to {linked.name}
            </button>
          {/if}
        </div>
        <span class="pana-list__end">
          {#key table.role}
            <button
              type="button"
              class="pana-button pana-button--ghost pana-icon-button"
              id="actions-{table.id}"
              aria-label="Actions for {table.name}"
              disabled={table.role === 'viewer'}
              data-can-delete={store.owner || store.me?.email === table.created_by}
              data-pana-menu-align="end"
              use:actionMenu={(value) => select(table, value)}
            >
              <Icon name="more-horizontal" />
            </button>
          {/key}
        </span>
      </li>
    {/each}
  </ul>
{/if}
<dialog
  use:formDialog
  bind:this={dialog}
  class="pana-dialog"
  data-purpose="form"
  aria-labelledby="name-title"
  onclose={() => {
    if (editing) {
      const action = document.getElementById('actions-' + editing.id);
      if (action && !action.matches(':disabled')) action.focus();
      else focus('table-' + editing.id);
    }
    editing = null;
  }}
>
  <form class="pana-dialog__form" onsubmit={save}>
    <div class="pana-dialog__header">
      <div class="pana-dialog__titles">
        <h2 class="pana-dialog__title" id="name-title" tabindex="-1">{title}</h2>
      </div>
    </div>
    <div class="pana-dialog__content stack">
      {#if editing}
        {#if duplicate}<p class="secondary">
            Copy “{editing.name}” with its rows and answers. Runs stay in the original table.
          </p>{/if}
        <Field
          id="rename"
          label={duplicate ? 'New table name' : 'Table name'}
          bind:value={drafts[key]}
          error={problem}
          disabled={!!store.busy}
        />{/if}
    </div>
    <div class="pana-dialog__footer">
      <button
        type="button"
        class="pana-button pana-button--secondary"
        onclick={() => dialog.close()}
      >
        Cancel
      </button>
      <button
        type="submit"
        class="pana-button pana-button--primary"
        disabled={!!store.busy}
        aria-busy={!!store.busy}
      >
        {store.busy ? (duplicate ? 'Duplicating…' : 'Saving…') : title}
      </button>
    </div>
  </form>
</dialog>

<style>
  .record {
    width: 100%;
  }
</style>
