<script lang="ts">
  import { tick } from 'svelte';
  import Field from '../lib/Field.svelte';
  import Icon from '../lib/Icon.svelte';
  import { focus } from '../lib/design';
  import { dateLabel, display, fieldOptions, hint, kind, link } from '../lib/values';
  import { message, stateText, type Leads } from '../lib/leads.svelte';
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
    store.drafts.edits[row.id] = { column: c.column_id, value: c.value };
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
    if (store.busy) return;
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
    const { id, table_id } = row;
    if (
      store.busy ||
      !(await store.confirm(
        'Remove 1 row?',
        'This removes “' + name + '” and all its values from “' + store.table?.name + '”.',
        'Remove 1 row',
      ))
    )
      return;
    removeError = '';
    store.busy = 'remove';
    try {
      await store.api.rowsRemoved({ table_id, row_ids: JSON.stringify([id]) });
      delete store.drafts.edits[id];
      if (store.route.row === id) {
        if (store.route.deep) void store.open({ screen: 'table', table: table_id }, true);
        else store.back({ screen: 'table', table: table_id });
      }
    } catch (error) {
      removeError = message(error, "Couldn't remove the row. Check your connection and try again.");
    } finally {
      store.busy = '';
    }
  }
</script>

<div>
  <p class="secondary">{store.table?.name}</p>
  <h1 id="screen-heading" tabindex="-1">{name}</h1>
</div>
{#if index !== -1}
  <nav class="heading" aria-label="Rows in the current view">
    <button
      class="pana-button pana-button--secondary pana-icon-button"
      aria-label="Previous row"
      disabled={!!store.busy || index + offset === 0}
      onclick={() => store.stepRow(-1)}
    >
      <Icon name="arrow-left-01" />
    </button>
    <span class="secondary">
      {(offset + index + 1).toLocaleString()} of {store.page.matching.toLocaleString()}
    </span>
    <button
      class="pana-button pana-button--secondary pana-icon-button"
      aria-label="Next row"
      disabled={!!store.busy || index + offset + 1 >= store.page.matching}
      onclick={() => store.stepRow(1)}
    >
      <Icon name="arrow-right-01" />
    </button>
  </nav>
{/if}
<ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Values">
  {#each row.cells as cell (cell.column_id)}
    {@const col = store.columns.find((c) => c.id === cell.column_id)}
    <li class="pana-list__item">
      {#if col && edit?.column === cell.column_id}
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
          <span class="pana-list__description">{cell.name}</span>
          <span class="pana-list__title evidence">
            {display(cell, cell.type)}{#if cell.state !== 'done'}{cell.value
                ? ' · '
                : ''}{stateText[cell.state]}{/if}
          </span>
          {#if cell.note}<span class="pana-list__description">{cell.note}</span>{/if}
          {#if cell.source}
            <span class="pana-list__description">
              {#if link(cell.source)}<a
                  class="pana-link pana-link--underline"
                  href={cell.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {cell.source}
                </a>{:else}{cell.source}{/if}
            </span>
          {/if}
          {#if cell.date || cell.by_hand}
            <span class="pana-list__description">
              {cell.by_hand ? 'Changed by hand · ' : ''}<time datetime={cell.date}>
                {dateLabel(cell.date)}
              </time>
            </span>
          {/if}
        </div>
        <span class="pana-list__end">
          <button
            id="edit-{cell.column_id}"
            class="pana-button pana-button--ghost pana-button--sm"
            aria-label="Edit {cell.name}"
            disabled={!!(edit && row.cells.some((c) => c.column_id === edit.column)) ||
              !!store.busy}
            onclick={() => begin(cell)}
          >
            Edit
          </button>
        </span>
      {/if}
    </li>
  {/each}
</ul>
<div class="danger">
  <button
    class="pana-button pana-button--destructive"
    aria-busy={store.busy === 'remove'}
    disabled={!!store.busy}
    onclick={remove}
  >
    Remove row
  </button>
  {#if removeError}<p role="alert">{removeError}</p>{/if}
</div>
