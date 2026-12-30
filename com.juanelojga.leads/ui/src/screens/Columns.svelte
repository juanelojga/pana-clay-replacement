<script lang="ts">
  import { message, type Leads } from '../lib/leads.svelte';
  import type { Column } from '../lib/api';
  import Icon from '../lib/Icon.svelte';
  let { store }: { store: Leads } = $props();
  import { columnKey } from '../lib/drafts';
  const local = $derived(store.drafts.columns[columnKey(store.route.table!)]);
  let problem = $state('');
  const saved = $derived(store.columns.filter((c) => !c.draft));
  async function update(c: Column, step: number) {
    if (store.viewer || store.busy || c.position + step < 1 || c.position + step > saved.length)
      return;
    problem = '';
    store.busy = 'move';
    try {
      if (step) await store.api.columnMoved({ id: c.id, position: c.position + step });
      else await store.api.columnHidden({ id: c.id, hidden: !c.hidden });
      await store.refresh();
    } catch (error) {
      problem = message(error, "Couldn't update this column. Try again.");
    } finally {
      store.busy = '';
    }
  }
</script>

<details class="panel" bind:open={store.view.columnsOpen}>
  <summary id="columns" class="pana-button pana-button--secondary pana-button--sm">
    Columns <Icon name="arrow-down-01" />
  </summary>
  <div class="column-list">
    {#if problem}<p role="alert">{problem}</p>{/if}
    <ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Columns">
      {#if local && (local.name || local.type !== 'text')}
        {@const label = local.name.trim() || 'Untitled column'}
        <li class="pana-list__item">
          <span class="pana-list__content">
            <span class="pana-list__title">{label}</span>
            <span class="pana-list__description">Draft</span>
          </span>
          <span class="pana-list__end">
            <button
              disabled={store.viewer}
              type="button"
              id="edit-local"
              class="pana-button pana-button--ghost pana-button--sm"
              aria-label="Edit {label}"
              onclick={() => store.open({ screen: 'column', table: store.route.table })}
            >
              Edit
            </button>
          </span>
        </li>
      {/if}
      {#each store.columns as col (col.id)}
        <li class="pana-list__item">
          <span class="pana-list__content">
            <span class="pana-list__title">{col.name}</span>
            <span class="pana-list__description">
              {col.draft ? 'Draft' : col.hidden ? 'Hidden' : 'Visible'}
            </span>
          </span>
          <span class="pana-list__end">
            {#if !col.builtin}
              <button
                disabled={store.viewer}
                type="button"
                id="edit-column-{col.id}"
                class="pana-button pana-button--ghost pana-button--sm"
                aria-label="Edit {col.name}"
                onclick={() =>
                  store.open({ screen: 'column', table: store.route.table, column: col.id })}
              >
                Edit
              </button>
            {/if}
            {#if !col.draft}
              <button
                disabled={store.viewer}
                type="button"
                class="pana-button pana-button--ghost pana-button--sm"
                aria-label="{col.hidden ? 'Show' : 'Hide'} {col.name}"
                aria-disabled={store.viewer || !!store.busy}
                onclick={() => update(col, 0)}
              >
                {col.hidden ? 'Show' : 'Hide'}
              </button>
              <button
                disabled={store.viewer}
                type="button"
                class="pana-button pana-button--ghost pana-icon-button"
                aria-label="Move {col.name} earlier"
                aria-disabled={store.viewer || col.position === 1 || !!store.busy}
                onclick={() => update(col, -1)}
              >
                <Icon name="arrow-up-01" />
              </button>
              <button
                disabled={store.viewer}
                type="button"
                class="pana-button pana-button--ghost pana-icon-button"
                aria-label="Move {col.name} later"
                aria-disabled={store.viewer || col.position === saved.length || !!store.busy}
                onclick={() => update(col, 1)}
              >
                <Icon name="arrow-down-01" />
              </button>
            {/if}
          </span>
        </li>
      {/each}
    </ul>
  </div>
</details>
