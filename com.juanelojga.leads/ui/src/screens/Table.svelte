<script lang="ts">
  import { type Leads, labelCount, stateText, message } from '../lib/leads.svelte';
  import type { LeadRow, Column, Cell } from '../lib/api';
  import { display } from '../lib/values';
  import { focus, pana } from '../lib/design';
  import Progress from './Progress.svelte';
  import Filters from './Filters.svelte';
  import RunSetup from './RunSetup.svelte';
  import Columns from './Columns.svelte';
  import Icon from '../lib/Icon.svelte';
  let { store }: { store: Leads } = $props();
  const table = $derived(store.table!);
  const v = $derived(store.view);
  const page = $derived(store.page);
  const visible = $derived(store.columns.filter((c) => !c.hidden && !c.draft));
  const name = $derived(store.columns.find((c) => c.builtin === 'name')!);
  const mobileResults = $derived(
    visible.filter(
      (c) => c.type === 'fit_score' || (c.type === 'ai' && c.id === store.runs[0]?.column_id),
    ),
  );
  const domain = $derived(store.columns.find((c) => c.builtin === 'domain'));
  const totalPages = $derived(Math.ceil(page.matching / 100));
  const current = $derived(Math.floor(v.offset / 100) + 1);
  const hasFilters = $derived(!!(v.search || v.filters.length));
  let width = $state(window.innerWidth);
  let problem = $state('');
  const rowName = (row: LeadRow) => row.cells[name.id]?.value || 'Row ' + row.id;
  function select(row: LeadRow) {
    v.selected = v.selected.includes(row.id)
      ? v.selected.filter((id) => id !== row.id)
      : [...v.selected, row.id];
  }
  function sort(col: Column) {
    store.changeView({
      sort: String(col.id),
      direction: v.sort === String(col.id) && v.direction === 'asc' ? 'desc' : 'asc',
    });
  }
  function pagination(node: HTMLElement) {
    const change = (e: Event) =>
      store.changeView({ offset: ((e as CustomEvent).detail.page - 1) * 100 });
    node.addEventListener('pana-page', change);
    return { destroy: () => node.removeEventListener('pana-page', change) };
  }
  async function remove() {
    const origin = store.route;
    const ids = [...v.selected],
      label = labelCount(ids.length);
    if (
      !(await store.confirm(
        'Remove ' + label + '?',
        'This removes the selected rows and their values from “' + table.name + '”.',
        'Remove ' + label,
      ))
    )
      return;
    if (store.busy) return;
    store.busy = 'remove';
    try {
      await store.refresh();
      if (store.route !== origin) return;
      if (
        store.problem ||
        store.changing ||
        JSON.stringify(ids) !== JSON.stringify(v.selected) ||
        !ids.every((id) => page.items.some((r) => r.id === id))
      ) {
        problem = 'The selection changed. Review the rows and try again.';
        return;
      }
      problem = '';
      await store.api.rowsRemoved({ table_id: table.id, row_ids: JSON.stringify(ids) });
      v.selected = [];
      await store.refresh();
      if (store.route === origin) focus();
    } catch (error) {
      problem = message(error, "Couldn't remove the rows. Check your connection and try again.");
    } finally {
      store.busy = '';
    }
  }
</script>

<svelte:window bind:innerWidth={width} />
{#snippet value(cell: Cell | undefined, col: Column)}
  {#if cell?.state === 'done'}{display(cell, col.type)}
  {:else}<span class="secondary">{stateText[cell?.state ?? 'empty']}</span>{/if}
{/snippet}
{#snippet checkbox(row: LeadRow)}
  <input
    type="checkbox"
    class="pana-checkbox"
    aria-label="Select {rowName(row)}"
    disabled={store.changing}
    checked={v.selected.includes(row.id)}
    onchange={() => select(row)}
  />
{/snippet}
<div class="heading">
  <div>
    <h1 id="screen-heading" tabindex="-1">{table.name}</h1>
    <p class="secondary">
      {table.kind === 'companies' ? 'Companies' : 'People'} · {hasFilters
        ? page.matching.toLocaleString() + ' of '
        : ''}{labelCount(page.total)}
    </p>
  </div>
  <div class="toolbar">
    <button
      class="pana-button pana-button--secondary"
      id="import"
      onclick={() => store.open({ screen: 'new', table: table.id })}
    >
      Import
    </button>
    <button
      class="pana-button pana-button--secondary"
      id="add-column"
      onclick={() => store.open({ screen: 'column', table: table.id })}
    >
      Add column
    </button>
    <button
      class="pana-button pana-button--primary"
      id="add-row"
      onclick={() => store.open({ screen: 'add', table: table.id })}
    >
      <Icon name="add-01" />Add row
    </button>
  </div>
</div>
{#each store.runs.filter((r, i) => i === 0 || r.state !== 'finished') as run (run.id)}
  <Progress {store} {run} />
{/each}
<div class="stack">
  {#if page.total || hasFilters}<Filters {store} />{/if}
  <div class="tools">
    <button
      type="button"
      id="run-toggle"
      class="pana-button pana-button--secondary pana-button--sm"
      aria-expanded={v.runOpen && !store.running}
      aria-controls={v.runOpen && !store.running ? 'run-setup' : undefined}
      disabled={!!store.busy || !!store.running}
      onclick={() => {
        v.runOpen = !v.runOpen;
        if (v.runOpen) v.columnsOpen = false;
      }}
    >
      Run <Icon name="arrow-down-01" />
    </button>
    {#if v.runOpen && !store.running}<RunSetup {store} />{/if}
    <Columns {store} />
  </div>
  {#if v.selected.length}
    <div class="toolbar">
      <span role="status">{v.selected.length} selected on this page</span>
      <button
        class="pana-button pana-button--secondary pana-button--sm"
        onclick={() => (v.selected = [])}
      >
        Clear selection
      </button>
      <button
        class="pana-button pana-button--destructive pana-button--sm"
        disabled={!!store.busy}
        aria-busy={store.busy === 'remove'}
        onclick={remove}
      >
        Remove
      </button>
    </div>
  {/if}
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if !page.matching && !store.changing}
    <div class="pana-empty-state" role="status">
      <div class="pana-empty-state__text">
        <h2 class="pana-empty-state__title">{hasFilters ? 'No matching rows' : 'No rows yet'}</h2>
        <p class="pana-empty-state__description">
          {hasFilters
            ? 'Try another search or clear your filters.'
            : table.kind === 'companies'
              ? 'Ask Pana: Add Atlas at atlas.example to ' + table.name
              : 'Ask Pana: Add Alex to ' + table.name}
        </p>
      </div>
    </div>
  {/if}
  {#if store.changing && store.problem}
    <p role="status">Results unavailable.</p>
  {:else}
    {#if width >= 620}
      {#key visible.map((c) => c.id).join(',')}
        <div
          class="pana-table-scroll grid"
          id="grid"
          aria-busy={store.changing}
          role="region"
          aria-label="Rows in {table.name}"
        >
          <table
            aria-label="Rows in {table.name}"
            class="pana-table pana-table--hover"
            data-pana-table
            use:pana={['PanaTable']}
          >
            <thead>
              <tr>
                <th scope="col" data-key="select" data-width="48px">
                  <input
                    type="checkbox"
                    class="pana-checkbox"
                    aria-label="Select all rows on this page"
                    disabled={!page.items.length || store.changing}
                    checked={!!page.items.length && v.selected.length === page.items.length}
                    indeterminate={!!v.selected.length && v.selected.length < page.items.length}
                    onchange={(e) =>
                      (v.selected = e.currentTarget.checked ? page.items.map((r) => r.id) : [])}
                  />
                </th>
                {#each visible as col (col.id)}
                  <th
                    scope="col"
                    data-key={col.id}
                    data-width="1fr"
                    data-min-width="168"
                    aria-sort={String(col.id) === v.sort
                      ? v.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined}
                  >
                    <button class="cell-link" onclick={() => sort(col)}>
                      {col.name}{#if String(col.id) === v.sort}<Icon
                          name={v.direction === 'asc' ? 'arrow-up-01' : 'arrow-down-01'}
                        />{/if}
                    </button>
                  </th>
                {:else}<th scope="col" data-width="1fr" data-key="open">Row</th>{/each}
              </tr>
            </thead>
            <tbody>
              {#each page.items as row (row.id)}
                <tr data-key={row.id} aria-selected={v.selected.includes(row.id)}>
                  <td>{@render checkbox(row)}</td>
                  {#each visible as col, i (col.id)}
                    <td>
                      {#if col.id === name.id || (!visible.includes(name) && i === 0)}
                        <button
                          id="row-{row.id}"
                          class="cell-link"
                          aria-label="Open {rowName(row)}"
                          onclick={() =>
                            store.open({ screen: 'row', table: table.id, row: row.id })}
                        >
                          {@render value(row.cells[col.id], col)}
                        </button>
                      {:else}{@render value(row.cells[col.id], col)}{/if}
                    </td>
                  {:else}<td>
                      <button
                        class="cell-link"
                        id="row-{row.id}"
                        onclick={() => store.open({ screen: 'row', table: table.id, row: row.id })}
                      >
                        Open row {row.id}
                      </button>
                    </td>{/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/key}
    {:else if page.items.length}
      <ul
        class="pana-list pana-list--divided pana-list--wrap"
        role="list"
        aria-label="Rows"
        aria-busy={store.changing}
      >
        {#each page.items as row (row.id)}
          <li class="pana-list__item">
            <span class="pana-list__start">{@render checkbox(row)}</span>
            <button
              type="button"
              class="record"
              id="row-{row.id}"
              aria-label="Open {rowName(row)}"
              aria-describedby="row-details-{row.id}"
              onclick={() => store.open({ screen: 'row', table: table.id, row: row.id })}
            >
              <span class="pana-list__content">
                <span class="pana-list__title">{rowName(row)}</span>
                <span class="mobile-details" id="row-details-{row.id}">
                  {#if domain}<span class="pana-list__description">
                      {row.cells[domain.id]?.value}
                    </span>{/if}
                  {#each mobileResults as result (result.id)}
                    <span class="pana-list__description">
                      {result.name} · {@render value(row.cells[result.id], result)}
                    </span>
                  {/each}
                </span>
              </span>
              <Icon name="arrow-right-01" />
            </button>
          </li>
        {/each}
      </ul>
    {/if}
    {#if totalPages > 1}
      <nav
        class="pana-pagination"
        aria-label="Pagination"
        data-pana-pagination
        data-pages={totalPages}
        data-page={current}
        use:pagination
      >
        <span class="pana-pagination__summary">
          {v.offset + 1}–{v.offset + page.items.length} of {page.matching}
        </span>
        <span class="pana-pagination__controls">
          <button
            type="button"
            class="pana-pagination__step"
            aria-label="Previous page"
            disabled={!v.offset}
          >
            <Icon name="arrow-left-01" />
          </button>
          <input
            class="pana-pagination__input"
            type="number"
            value={current}
            min="1"
            max={totalPages}
            aria-label="Page"
          />
          <span class="pana-pagination__total">of {totalPages}</span>
          <button
            type="button"
            class="pana-pagination__step"
            aria-label="Next page"
            disabled={!page.next}
          >
            <Icon name="arrow-right-01" />
          </button>
        </span>
      </nav>
    {/if}
  {/if}
</div>
