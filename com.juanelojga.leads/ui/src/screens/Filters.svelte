<script lang="ts">
  import { formDialog } from '../lib/design';
  import { tick } from 'svelte';
  import type { Leads } from '../lib/leads.svelte';
  import { freshView, stateText } from '../lib/leads.svelte';
  import Field from '../lib/Field.svelte';
  import Icon from '../lib/Icon.svelte';
  import { conditions, operators, emailFilters, approvals } from '../lib/values';
  import type { Filter } from '../lib/api';
  let { store }: { store: Leads } = $props();
  let sheet: HTMLDialogElement;
  // svelte-ignore state_referenced_locally
  const table = store.route.table!;
  let draft = $state({ filters: [] as Filter[], sort: '', direction: 'asc' });
  const v = $derived(store.view);
  const cols = $derived(
    store.columns
      .filter((c) => !c.draft || c.type === 'work_email')
      .map((c) => ({ value: String(c.id), label: c.name + (c.draft ? ' (draft)' : '') })),
  );
  const filterCols = $derived(
    store.table?.kind === 'people'
      ? [...cols, { value: '0', label: 'Approval' }, { value: '-1', label: 'Do not contact' }]
      : cols,
  );
  const approvalOptions = Object.entries(approvals).map(([value, label]) => ({ value, label }));
  const blockedOptions = [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ];
  const operations = operators([...conditions, 'contains', 'state_is']);
  const forColumn = (id: number) =>
    store.columns.some((c) => c.id === id && c.type === 'work_email')
      ? [{ value: 'email_status_is', label: 'Email status is' }, ...operations]
      : operations;
  const states = Object.entries(stateText).map(([value, label]) => ({ value, label }));
  const title = (id: number | string) =>
    filterCols.find((c) => c.value === String(id))?.label ?? '';
  async function open() {
    const saved = store.drafts.filters[table];
    draft = saved ?? { filters: $state.snapshot(v.filters), sort: v.sort, direction: v.direction };
    draft.filters = draft.filters.filter((f) =>
      filterCols.some((c) => c.value === String(f.column_id)),
    );
    if (!cols.some((c) => c.value === draft.sort)) draft.sort = '';
    store.drafts.filters[table] = draft;
    await tick();
    if (window.PanaSheet) window.PanaSheet.open(sheet);
    else sheet.showModal();
  }
  function apply() {
    store.changeView($state.snapshot(draft));
    delete store.drafts.filters[table];
    if (window.PanaSheet) window.PanaSheet.close(sheet);
    else sheet.close();
  }
</script>

<div class="search">
  <Field
    id="search"
    label="Search rows"
    kind="search"
    placeholder="Search all columns"
    value={v.search}
    onchange={(search) => store.changeView({ search }, 180)}
  />
  <button
    type="button"
    class="pana-button pana-button--secondary"
    onclick={open}
    id="filters"
    aria-haspopup="dialog"
  >
    <Icon name="filter-horizontal" />Filters and sort
  </button>
</div>
{#if v.filters.length || v.sort || v.search}
  <div class="toolbar secondary">
    {#if v.search}<span>“{v.search}”</span>{/if}
    {#each v.filters as f, i (i)}<span>
        {title(f.column_id)}
        {#if f.op === 'approval_is'}
          · {approvalOptions.find((item) => item.value === f.value)?.label}
        {:else if f.op === 'blocked_is'}
          · {f.value === 'true' ? 'Yes' : 'No'}
        {:else if f.op === 'email_status_is'}
          · {emailFilters.find((item) => item.value === f.value)?.label}
        {:else}
          {f.op.replaceAll('_', ' ')}
          {f.value}
        {/if}
      </span>{/each}
    {#if v.sort}<span>
        {title(v.sort)} · {v.direction === 'asc' ? 'Ascending' : 'Descending'}
      </span>{/if}
    <button
      type="button"
      class="pana-button pana-button--secondary pana-button--sm"
      onclick={() => {
        delete store.drafts.filters[table];
        store.changeView(freshView());
      }}
    >
      Clear filters
    </button>
  </div>
{/if}
<dialog
  use:formDialog
  bind:this={sheet}
  id="filters-sheet"
  class="pana-bottom-sheet"
  aria-label="Filters and sort"
  data-height="hug"
  data-purpose="form"
>
  <div class="pana-bottom-sheet__panel">
    <div class="pana-bottom-sheet__handle" aria-hidden="true"></div>
    <div class="pana-bottom-sheet__header">
      <h3 class="pana-bottom-sheet__title">Filters and sort</h3>
      <button
        type="button"
        class="pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close"
        aria-label="Close"
        data-sheet-close
      >
        <Icon name="cancel-01" />
      </button>
    </div>
    <div class="pana-bottom-sheet__body">
      <div class="stack">
        {#each draft.filters as filter, i (i)}
          <div class="stack">
            <Field
              id="filter-{i}"
              label="Column {i + 1}"
              options={filterCols}
              value={String(filter.column_id)}
              onchange={(id) => {
                filter.column_id = Number(id);
                if (id === '0') {
                  filter.op = 'approval_is';
                  filter.value = 'pending';
                } else if (id === '-1') {
                  filter.op = 'blocked_is';
                  filter.value = 'true';
                } else if (['approval_is', 'blocked_is', 'email_status_is'].includes(filter.op)) {
                  filter.op = 'is';
                  filter.value = '';
                }
              }}
            />
            {#if filter.column_id > 0}<Field
                id="operation-{i}"
                label="Condition {i + 1}"
                options={forColumn(filter.column_id)}
                bind:value={filter.op}
                onchange={(op) =>
                  (filter.value =
                    op === 'state_is' ? 'done' : op === 'email_status_is' ? 'missing' : '')}
              />
            {/if}
            {#if !['is_empty', 'is_not_empty'].includes(filter.op)}
              <Field
                id="filter-value-{i}"
                label="Value {i + 1}"
                options={filter.op === 'approval_is'
                  ? approvalOptions
                  : filter.op === 'blocked_is'
                    ? blockedOptions
                    : filter.op === 'state_is'
                      ? states
                      : filter.op === 'email_status_is'
                        ? emailFilters
                        : undefined}
                bind:value={filter.value}
              />
            {/if}
            <button
              type="button"
              class="pana-button pana-button--ghost pana-button--sm"
              onclick={() => draft.filters.splice(i, 1)}
            >
              Remove filter {i + 1}
            </button>
          </div>
        {/each}
        {#if draft.filters.length < 10}<button
            type="button"
            class="pana-button pana-button--secondary"
            onclick={() =>
              draft.filters.push({ column_id: Number(cols[0].value), op: 'is', value: '' })}
          >
            Add filter
          </button>{/if}
        <Field
          id="sort"
          label="Sort by"
          options={[{ value: '', label: 'Table order' }, ...cols]}
          bind:value={draft.sort}
        />
        {#if draft.sort}<Field
            id="direction"
            label="Direction"
            options={[
              { value: 'asc', label: 'Ascending' },
              { value: 'desc', label: 'Descending' },
            ]}
            bind:value={draft.direction}
          />{/if}
      </div>
      <div class="pana-bottom-sheet__footer">
        <button type="button" class="pana-button pana-button--primary" onclick={apply}>
          Apply filters and sort
        </button>
        <button
          type="button"
          class="pana-button pana-button--secondary"
          data-sheet-close
          onclick={() => {
            delete store.drafts.filters[table];
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
</dialog>
