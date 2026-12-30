<script lang="ts">
  import { removeRows, deletePerson } from '../lib/remove';
  import { tick } from 'svelte';
  import PersonReview from '../lib/PersonReview.svelte';
  import Evidence from '../lib/Evidence.svelte';
  import Field from '../lib/Field.svelte';
  import Icon from '../lib/Icon.svelte';
  import { focus } from '../lib/design';
  import { fieldOptions, hint, kind } from '../lib/values';
  import { message, type Leads } from '../lib/leads.svelte';
  import type { RowDetail } from '../lib/api';
  let { store }: { store: Leads } = $props();
  const row = $derived(store.row!);
  const name = $derived(
    row.cells.find((c) => store.columns.find((x) => x.id === c.column_id)?.builtin === 'name')
      ?.value ?? 'Row ' + row.id,
  );
  const edit = $derived(store.drafts.edits[row.id]);
  const index = $derived(store.page.items.findIndex((r) => r.id === row.id));
  const offset = $derived(store.route.rowOffset ?? store.view.offset);
  let problem = $state(''),
    removeError = $state('');
  async function begin(c: RowDetail['cells'][number]) {
    problem = '';
    store.drafts.edits[row.id] = { table: row.table_id, column: c.column_id, value: c.value };
    await tick();
    focus('value');
  }
  async function cancel() {
    const id = edit.column;
    delete store.drafts.edits[row.id];
    problem = '';
    await tick();
    focus('edit-' + id);
  }
  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (store.busy || store.viewer) return;
    const id = row.id,
      column_id = edit.column;
    problem = '';
    store.busy = 'save';
    try {
      await store.api.cellEdited({ row_id: id, column_id, value: edit.value });
      delete store.drafts.edits[id];
      await store.refresh();
    } catch (error) {
      problem = message(error, "Couldn't save your change. Check your connection and try again.");
    } finally {
      store.busy = '';
      await tick();
      if (store.route.row === id) focus(problem ? 'value' : 'edit-' + column_id);
    }
  }
  async function remove() {
    removeError = await removeRows(store);
  }
</script>

<div>
  <p class="secondary">{store.table?.name}</p>
  <h1 id="screen-heading" tabindex="-1">{name}</h1>
  {#if store.viewer}<p class="secondary">You can view this table</p>{/if}
</div>
{#if index !== -1 || store.page.previous !== undefined}
  <nav class="heading" aria-label="Rows in the current view">
    <button
      type="button"
      class="pana-button pana-button--secondary pana-icon-button"
      aria-label="Previous row"
      disabled={!!store.busy ||
        (store.page.previous === undefined ? index + offset === 0 : !store.page.previous)}
      onclick={() => store.stepRow(-1)}
    >
      <Icon name="arrow-left-01" />
    </button>
    <span class="secondary">
      {#if index >= 0}{(offset + index + 1).toLocaleString()} of {store.page.matching.toLocaleString()}
      {:else}Outside current filters · {store.page.matching.toLocaleString()} matching{/if}
    </span>
    <button
      type="button"
      class="pana-button pana-button--secondary pana-icon-button"
      aria-label="Next row"
      disabled={!!store.busy ||
        (store.page.following === undefined
          ? index + offset + 1 >= store.page.matching
          : !store.page.following)}
      onclick={() => store.stepRow(1)}
    >
      <Icon name="arrow-right-01" />
    </button>
  </nav>
{/if}
{#snippet editButton(cell: RowDetail['cells'][number])}
  <span class="pana-list__end">
    <button
      type="button"
      id="edit-{cell.column_id}"
      class="pana-button pana-button--ghost pana-button--sm"
      aria-label="Edit {cell.name}"
      disabled={store.viewer ||
        !!(edit && row.cells.some((c) => c.column_id === edit.column)) ||
        !!store.busy}
      onclick={() => begin(cell)}
    >
      Edit
    </button>
  </span>
{/snippet}
{#snippet valueItem(cell: RowDetail['cells'][number])}
  {@const col = store.columns.find((c) => c.id === cell.column_id)}
  <li class="pana-list__item">
    {#if !store.viewer && col && edit?.column === cell.column_id}
      <form class="stack grow" novalidate onsubmit={save}>
        <Field
          id="value"
          label={cell.name}
          kind={kind(col)}
          options={fieldOptions(col)}
          hint={hint(col)}
          error={problem}
          disabled={!!store.busy}
          bind:value={edit.value}
        />
        <div class="actions">
          <button
            type="button"
            class="pana-button pana-button--secondary"
            disabled={!!store.busy}
            onclick={cancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            class="pana-button pana-button--primary"
            disabled={!!store.busy}
            aria-busy={store.busy === 'save'}
          >
            {store.busy === 'save' ? 'Saving…' : 'Save value'}
          </button>
        </div>
      </form>
    {:else}
      <div class="pana-list__content">
        {#if cell.type === 'message_draft'}
          <div class="heading">
            <span class="pana-list__description">{cell.name}</span>
            {@render editButton(cell)}
          </div>
        {:else}
          <span class="pana-list__description">{cell.name}</span>
        {/if}
        {#if col?.builtin === 'company' && row.company?.row_id}
          <button
            class="cell-link"
            type="button"
            id="linked-company"
            onclick={() =>
              store.open({
                screen: 'row',
                table: store.table?.company_table_id ?? undefined,
                row: row.company!.row_id!,
              })}
          >
            {row.company.name}
          </button>
        {:else}
          <Evidence {cell} type={cell.type} />
          {#if cell.type === 'formula'}<span class="pana-list__description">
              Calculated from the row.{store.viewer ? '' : ' Edit the formula in Columns.'}
            </span>{/if}
        {/if}
      </div>
      {#if col?.builtin !== 'company' && cell.type !== 'find_people' && cell.type !== 'formula' && cell.type !== 'message_draft'}
        {@render editButton(cell)}
      {/if}
    {/if}
  </li>
{/snippet}
{#if row.approval}
  {#key row.id}
    <PersonReview {store} {row} {name}>
      {#each row.cells.filter((c) => c.type === 'message_draft') as draft (draft.column_id)}
        <ul class="pana-list pana-list--wrap" role="list" aria-label="Message draft">
          {@render valueItem(draft)}
        </ul>
      {/each}
    </PersonReview>
  {/key}
{/if}
<ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Values">
  {#each row.cells.filter((c) => c.type !== 'message_draft') as cell (cell.column_id)}
    {@render valueItem(cell)}
  {/each}
</ul>
<div class="danger">
  {#if row.approval}
    <div>
      <h2>Remove or delete</h2>
      <p class="secondary">
        Remove row affects this table only. Delete person applies across all tables.
      </p>
    </div>
  {/if}
  <div class="toolbar">
    <button
      id="remove-rows"
      type="button"
      class="pana-button"
      class:pana-button--secondary={!!row.approval}
      class:pana-button--destructive={!row.approval}
      aria-busy={store.busy === 'remove'}
      disabled={store.viewer || !!store.busy}
      onclick={remove}
    >
      Remove row
    </button>
    {#if row.approval}
      <button
        type="button"
        id="delete-person"
        class="pana-button pana-button--destructive"
        disabled={store.viewer || !!store.busy}
        aria-busy={store.busy === 'delete-person'}
        onclick={async () => (removeError = await deletePerson(store, row, name))}
      >
        {store.busy === 'delete-person' ? 'Deleting…' : 'Delete person'}
      </button>
    {/if}
  </div>
  {#if removeError}<p role="alert">{removeError}</p>{/if}
</div>
